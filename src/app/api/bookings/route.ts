import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Direct booking is disabled. Use the Stripe Checkout flow to reserve and pay for a ticket." },
    { status: 410 }
  );
}
