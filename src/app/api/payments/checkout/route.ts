import { randomUUID } from "node:crypto";
import { BookingStatus, PaymentStatus, Prisma } from "@prisma/client";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { getCurrencyMinorUnitMultiplier } from "@/lib/currency";
import { getStripe, getStripeCurrency } from "@/lib/stripe";

const checkoutSchema = z.object({
  ticketId: z.string().min(1).max(64),
  seatNumbers: z.array(z.string().regex(/^\d{1,2}[A-D]$/)).min(1).max(6),
  passengerName: z.string().trim().min(2).max(80),
  passengerEmail: z.string().trim().email().max(254),
  passengerPhone: z.string().trim().min(7).max(30)
});

function getSeatIndex(seatNumber: string) {
  const match = /^(\d{1,2})([A-D])$/.exec(seatNumber);
  if (!match) return -1;
  const row = Number(match[1]);
  return (row - 1) * 4 + match[2].charCodeAt(0) - 65;
}

function getAppBaseUrl() {
  const appUrl = new URL(process.env.APP_BASE_URL ?? "http://localhost:3000");
  if (appUrl.protocol !== "https:" && appUrl.hostname !== "localhost" && appUrl.hostname !== "127.0.0.1") {
    throw new Error("APP_BASE_URL must use HTTPS outside local development.");
  }
  return appUrl.origin;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in before booking a ticket." }, { status: 401 });
  if (user.role === "SELLER" || user.role === "OPERATOR") {
    return NextResponse.json({ error: "Seller and operator accounts can browse tickets but cannot purchase them." }, { status: 403 });
  }

  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Stripe Checkout is not configured. Add STRIPE_SECRET_KEY to the server environment." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
    throw error;
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Check the passenger details and select 1 to 6 valid seats." }, { status: 400 });
  if (new Set(parsed.data.seatNumbers).size !== parsed.data.seatNumbers.length) {
    return NextResponse.json({ error: "A seat can only be selected once." }, { status: 400 });
  }

  let stripe: ReturnType<typeof getStripe>;
  let currency: string;
  let baseUrl: string;
  try {
    stripe = getStripe();
    currency = getStripeCurrency();
    baseUrl = getAppBaseUrl();
  } catch (error) {
    console.error("Stripe Checkout configuration is invalid.", error);
    return NextResponse.json({ error: "Stripe Checkout configuration is invalid. Check the server payment settings." }, { status: 503 });
  }

  const expiresAt = new Date(Date.now() + 35 * 60 * 1000);
  const stripeExpiresAt = Math.floor(expiresAt.getTime() / 1000);
  const currencyMultiplier = getCurrencyMinorUnitMultiplier(currency);

  let booking: Awaited<ReturnType<typeof reserveBooking>>;
  try {
    booking = await reserveBooking(parsed.data, user.id, currency, expiresAt);
  } catch (error) {
    if (error instanceof Error && error.message === "TRIP_UNAVAILABLE") {
      return NextResponse.json({ error: "This trip is no longer available for booking." }, { status: 404 });
    }
    if (error instanceof Error && error.message === "SEAT_TAKEN") {
      return NextResponse.json({ error: "One or more selected seats have just been reserved. Refresh the trip and choose again." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "INVALID_SEAT") {
      return NextResponse.json({ error: "One or more selected seats are not valid for this bus." }, { status: 400 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return NextResponse.json({ error: "Another passenger is booking this trip. Refresh and try again." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2024") {
      console.error("Checkout could not acquire a database connection from the pool.", error);
      return NextResponse.json(
        { error: "Booking is temporarily busy. Please wait a moment and try again." },
        { status: 503, headers: { "Retry-After": "3" } }
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2028") {
      console.error("Checkout seat reservation transaction timed out.", error);
      return NextResponse.json(
        { error: "Seat reservation took too long. No ticket was booked; refresh the trip and try again." },
        { status: 503 }
      );
    }
    throw error;
  }

  const { payment } = booking;
  if (!payment) throw new Error("Checkout booking was created without its payment record.");
  revalidateTag("trips", { expire: 0 });
  const metadata = { bookingId: booking.id, paymentId: payment.id, userId: user.id };
  let checkoutSession: Awaited<ReturnType<typeof stripe.checkout.sessions.create>>;
  try {
    checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: parsed.data.passengerEmail,
      client_reference_id: booking.id,
      metadata,
      payment_intent_data: { metadata },
      line_items: [{
        quantity: parsed.data.seatNumbers.length,
        price_data: {
          currency,
          unit_amount: booking.ticket.fare * currencyMultiplier,
          product_data: {
            name: `${booking.ticket.route.origin} to ${booking.ticket.route.destination}`,
            description: `${booking.ticket.busName} · ${parsed.data.seatNumbers.join(", ")} · ${booking.bookingCode}`
          }
        }
      }],
      expires_at: stripeExpiresAt,
      success_url: `${baseUrl}/dashboard/payments/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/dashboard/payments?checkout=cancelled`
    });
  } catch (error) {
    console.error("Could not create Stripe Checkout session.", error);
    await cancelPendingBooking(booking.id, payment.id);
    return NextResponse.json({ error: "Could not start Stripe Checkout. Your seat hold was released; please try again." }, { status: 502 });
  }

  if (!checkoutSession.url) {
    await cancelPendingBooking(booking.id, payment.id);
    return NextResponse.json({ error: "Stripe did not return a checkout link. Your seat hold was released." }, { status: 502 });
  }

  const providerExpiry = checkoutSession.expires_at
    ? new Date(checkoutSession.expires_at * 1000)
    : expiresAt;
  await db.$transaction(async (tx) => {
    await tx.payment.updateMany({
      where: { id: payment.id, status: PaymentStatus.PENDING },
      data: { checkoutSessionId: checkoutSession.id, checkoutUrl: checkoutSession.url, expiresAt: providerExpiry }
    });
    await tx.booking.updateMany({
      where: { id: booking.id, status: BookingStatus.PENDING },
      data: { expiresAt: providerExpiry }
    });
  }, { maxWait: 10_000, timeout: 20_000 });

  return NextResponse.json({ checkoutUrl: checkoutSession.url });
}

async function reserveBooking(
  input: z.infer<typeof checkoutSchema>,
  userId: string,
  currency: string,
  expiresAt: Date
) {
  return db.$transaction(async (tx) => {
    const lockedTrips = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "tickets" WHERE "id" = ${input.ticketId} FOR UPDATE
    `;
    if (lockedTrips.length === 0) throw new Error("TRIP_UNAVAILABLE");

    const now = new Date();
    const trip = await tx.ticket.findUnique({
      where: { id: input.ticketId },
      include: { route: true, operator: true }
    });
    if (!trip || trip.status !== "SCHEDULED" || trip.departureAt <= now) throw new Error("TRIP_UNAVAILABLE");
    const multiplier = getCurrencyMinorUnitMultiplier(currency);
    const totalMinorUnits = trip.fare * input.seatNumbers.length * multiplier;
    if (!Number.isSafeInteger(totalMinorUnits) || totalMinorUnits > 2_147_483_647 || trip.fare <= 0) {
      throw new Error("TRIP_UNAVAILABLE");
    }
    if (input.seatNumbers.some((seat) => getSeatIndex(seat) < 0 || getSeatIndex(seat) >= trip.totalSeats)) {
      throw new Error("INVALID_SEAT");
    }

    const occupiedBookings = await tx.booking.findMany({
      where: {
        ticketId: trip.id,
        OR: [
          { status: BookingStatus.CONFIRMED },
          { status: BookingStatus.PENDING, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }
        ]
      },
      select: { seatNumbers: true }
    });
    const occupiedSeats = new Set(occupiedBookings.flatMap((existing) => existing.seatNumbers));
    if (input.seatNumbers.some((seat) => occupiedSeats.has(seat))) throw new Error("SEAT_TAKEN");

    const amount = totalMinorUnits;
    return tx.booking.create({
      data: {
        bookingCode: `RP-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
        userId,
        ticketId: trip.id,
        seatNumbers: input.seatNumbers,
        passengerName: input.passengerName,
        passengerEmail: input.passengerEmail.toLowerCase(),
        passengerPhone: input.passengerPhone,
        totalAmount: trip.fare * input.seatNumbers.length,
        status: BookingStatus.PENDING,
        expiresAt,
        payment: {
          create: {
            amount,
            currency,
            status: PaymentStatus.PENDING,
            expiresAt
          }
        }
      },
      include: { payment: true, ticket: { include: { route: true, operator: true } } }
    });
  }, {
    isolationLevel: "ReadCommitted",
    maxWait: 10_000,
    timeout: 20_000
  });
}

async function cancelPendingBooking(bookingId: string, paymentId: string) {
  await db.$transaction([
    db.booking.updateMany({
      where: { id: bookingId, status: BookingStatus.PENDING },
      data: { status: BookingStatus.CANCELLED, expiresAt: null }
    }),
    db.payment.updateMany({
      where: { id: paymentId, status: PaymentStatus.PENDING },
      data: { status: PaymentStatus.FAILED, checkoutUrl: null, expiresAt: null }
    })
  ]);
  revalidateTag("trips", { expire: 0 });
}
