import type Stripe from "stripe";
import { PaymentStatus } from "@prisma/client";
import { db } from "@/lib/prisma";
import { sendBookingConfirmation } from "@/lib/brevo";

const transactionOptions = { maxWait: 10_000, timeout: 20_000 };

export async function finalizePaidCheckout(session: Stripe.Checkout.Session, expectedUserId?: string) {
  if (session.mode !== "payment") throw new Error("Stripe Checkout session is not a payment session.");
  if (session.payment_status !== "paid") return null;
  const paymentId = session.metadata?.paymentId;
  const bookingId = session.metadata?.bookingId;
  const userId = session.metadata?.userId;
  if (!paymentId || !bookingId || !userId) throw new Error("Stripe Checkout metadata is incomplete.");

  const result = await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            ticket: { include: { route: true, operator: true } }
          }
        }
      }
    });
    if (!payment || payment.bookingId !== bookingId) throw new Error("Stripe payment record was not found.");
    if (payment.booking.userId !== userId) throw new Error("Stripe Checkout user does not match the booking.");
    if (expectedUserId && payment.booking.userId !== expectedUserId) throw new Error("Stripe payment does not belong to this user.");
    if (payment.checkoutSessionId && payment.checkoutSessionId !== session.id) throw new Error("Stripe Checkout session does not match the payment.");
    if (payment.amount !== session.amount_total || payment.currency !== session.currency) {
      throw new Error("Stripe payment amount or currency does not match the booking.");
    }

    if (payment.status === PaymentStatus.SUCCEEDED) {
      return { booking: payment.booking, newlyConfirmed: false };
    }
    if (payment.status !== PaymentStatus.PENDING) throw new Error("This booking is no longer awaiting payment.");

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.SUCCEEDED,
        checkoutSessionId: session.id,
        paymentIntentId,
        checkoutUrl: null,
        paidAt: new Date()
      }
    });
    const booking = await tx.booking.update({
      where: { id: payment.bookingId },
      data: { status: "CONFIRMED", confirmedAt: new Date(), expiresAt: null },
      include: { ticket: { include: { route: true, operator: true } } }
    });

    return { booking, newlyConfirmed: true };
  }, transactionOptions);

  if (result.newlyConfirmed) {
    await sendBookingConfirmation(result.booking).catch((error) => {
      console.error("Brevo delivery failed after Stripe payment.", error);
    });
  }
  return result.booking;
}

export async function releaseUnpaidCheckout(
  session: Stripe.Checkout.Session,
  status: typeof PaymentStatus.EXPIRED | typeof PaymentStatus.FAILED
) {
  const paymentId = session.metadata?.paymentId;
  const bookingId = session.metadata?.bookingId;
  if (!paymentId || !bookingId) throw new Error("Stripe Checkout metadata is incomplete.");

  await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new Error("Stripe payment record was not found.");
    if (payment.bookingId !== bookingId) throw new Error("Stripe payment metadata does not match the booking.");
    if (payment.checkoutSessionId && payment.checkoutSessionId !== session.id) {
      throw new Error("Stripe Checkout session does not match the payment.");
    }
    if (payment.status !== PaymentStatus.PENDING) return;

    await tx.payment.update({
      where: { id: payment.id },
      data: { status, checkoutSessionId: session.id, checkoutUrl: null }
    });
    await tx.booking.updateMany({
      where: { id: payment.bookingId, status: "PENDING" },
      data: { status: "CANCELLED", expiresAt: null }
    });
  }, transactionOptions);
}
