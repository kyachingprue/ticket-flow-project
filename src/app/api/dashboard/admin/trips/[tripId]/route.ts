import { NextResponse } from "next/server";
import { BookingStatus, Prisma, TicketStatus } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";

const tripSchema = z.object({
  origin: z.string().trim().min(2).max(100),
  destination: z.string().trim().min(2).max(100),
  busName: z.string().trim().min(2).max(100),
  busType: z.enum(["AC", "Non-AC", "Business Class", "Sleeper"]),
  departureAt: z.string().datetime(),
  arrivalAt: z.string().datetime(),
  fare: z.number().int().min(1).max(100_000),
  totalSeats: z.number().int().min(4).max(80),
  status: z.nativeEnum(TicketStatus)
});

async function requireAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

function refreshAdminTripViews() {
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/tickets");
  revalidatePath("/dashboard/admin/analytics");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/operator/trips");
  revalidatePath("/dashboard/seller/tickets");
  revalidatePath("/dashboard/reports");
  revalidateTag("trips", { expire: 0 });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ tripId: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

  const { tripId: ticketId } = await context.params;
  if (!ticketId || ticketId.length > 64) return NextResponse.json({ error: "Invalid trip." }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Enter valid trip details." }, { status: 400 });
    throw error;
  }
  const parsed = tripSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Check each field and enter valid trip details." }, { status: 400 });

  const input = parsed.data;
  if (input.origin.toLocaleLowerCase() === input.destination.toLocaleLowerCase()) {
    return NextResponse.json({ error: "Origin and destination must be different." }, { status: 400 });
  }
  const departureAt = new Date(input.departureAt);
  const arrivalAt = new Date(input.arrivalAt);
  if (arrivalAt <= departureAt) return NextResponse.json({ error: "Arrival must be after departure." }, { status: 400 });

  try {
    const updatedTrip = await db.$transaction(async (tx) => {
      const lockedTrips = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "tickets" WHERE "id" = ${ticketId} FOR UPDATE
      `;
      if (lockedTrips.length === 0) throw new Error("TRIP_NOT_FOUND");

      const trip = await tx.ticket.findUnique({
        where: { id: ticketId },
        select: { id: true, totalSeats: true }
      });
      if (!trip) throw new Error("TRIP_NOT_FOUND");

      const activeBookings = await tx.booking.findMany({
        where: {
          ticketId,
          OR: [
            { status: BookingStatus.CONFIRMED },
            { status: BookingStatus.PENDING, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }
          ]
        },
        select: { seatNumbers: true }
      });
      const outOfRangeSeat = activeBookings
        .flatMap((booking) => booking.seatNumbers)
        .find((seatNumber) => {
          const match = /^(\d{1,2})([A-D])$/.exec(seatNumber);
          if (!match) return true;
          const seatIndex = (Number(match[1]) - 1) * 4 + match[2].charCodeAt(0) - 65;
          return seatIndex < 0 || seatIndex >= input.totalSeats;
        });
      if (outOfRangeSeat) throw new Error("SEAT_CAPACITY_CONFLICT");

      const route = await tx.route.findFirst({
        where: {
          origin: { equals: input.origin, mode: "insensitive" },
          destination: { equals: input.destination, mode: "insensitive" }
        },
        select: { id: true }
      });
      const savedRoute = route ?? await tx.route.create({
        data: { origin: input.origin, destination: input.destination },
        select: { id: true }
      });

      return tx.ticket.update({
        where: { id: ticketId },
        data: {
          routeId: savedRoute.id,
          busName: input.busName,
          busType: input.busType,
          departureAt,
          arrivalAt,
          fare: input.fare,
          totalSeats: input.totalSeats,
          status: input.status
        },
        select: { id: true }
      });
    }, { maxWait: 10_000, timeout: 20_000 });

    refreshAdminTripViews();
    return NextResponse.json(updatedTrip);
  } catch (error) {
    if (error instanceof Error && error.message === "TRIP_NOT_FOUND") {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }
    if (error instanceof Error && error.message === "SEAT_CAPACITY_CONFLICT") {
      return NextResponse.json({ error: "Seat capacity cannot be reduced while an active booking uses a seat outside the new capacity." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }
    throw error;
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ tripId: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

  const { tripId: ticketId } = await context.params;
  if (!ticketId || ticketId.length > 64) return NextResponse.json({ error: "Invalid trip." }, { status: 400 });

  const result = await db.$transaction(async (tx) => {
    const lockedTrips = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "tickets" WHERE "id" = ${ticketId} FOR UPDATE
    `;
    if (lockedTrips.length === 0) return { kind: "not_found" as const };

    const bookingCount = await tx.booking.count({ where: { ticketId } });
    if (bookingCount > 0) return { kind: "has_bookings" as const };

    await tx.ticket.delete({ where: { id: ticketId } });
    return { kind: "deleted" as const };
  }, { maxWait: 10_000, timeout: 20_000 });

  if (result.kind === "not_found") return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  if (result.kind === "has_bookings") {
    return NextResponse.json({ error: "This trip has booking history and cannot be deleted. Cancel the trip instead to preserve its records." }, { status: 409 });
  }

  refreshAdminTripViews();
  return NextResponse.json({ deleted: true });
}
