import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getStripe } from "@/lib/stripe";
import { finalizePaidCheckout } from "@/lib/stripe-checkout";

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

export async function GET(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const requestUrl = new URL(request.url);

  if (!userId) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${requestUrl.pathname}${requestUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  const sessionId = requestUrl.searchParams.get("session_id");
  if (!sessionId) return redirectTo(request, "/dashboard/payments?checkout=verification-failed");

  try {
    const checkout = await getStripe().checkout.sessions.retrieve(sessionId);
    if (checkout.metadata?.userId !== userId) {
      return redirectTo(request, "/dashboard/payments?checkout=verification-failed");
    }
    if (checkout.payment_status !== "paid") {
      return redirectTo(request, "/dashboard/payments?checkout=processing");
    }

    await finalizePaidCheckout(checkout, userId);
    return redirectTo(request, "/dashboard/payments?checkout=success");
  } catch (error) {
    console.error("Could not verify completed Stripe Checkout session.", error);
    return redirectTo(request, "/dashboard/payments?checkout=processing");
  }
}
