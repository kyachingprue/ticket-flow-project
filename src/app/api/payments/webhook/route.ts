import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { PaymentStatus } from "@prisma/client";
import { getStripe } from "@/lib/stripe";
import { finalizePaidCheckout, releaseUnpaidCheckout } from "@/lib/stripe-checkout";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });

  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed.", error);
    return NextResponse.json({ error: "Invalid Stripe webhook signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      await finalizePaidCheckout(event.data.object);
    } else if (event.type === "checkout.session.expired") {
      await releaseUnpaidCheckout(event.data.object, PaymentStatus.EXPIRED);
    } else if (event.type === "checkout.session.async_payment_failed") {
      await releaseUnpaidCheckout(event.data.object, PaymentStatus.FAILED);
    }
  } catch (error) {
    console.error("Stripe webhook processing failed.", { eventId: event.id, error });
    return NextResponse.json({ error: "Could not process Stripe event." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
