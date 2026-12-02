"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, CircleX, LoaderCircle, X } from "lucide-react";
import toast from "react-hot-toast";

const checkoutNotices = {
  success: {
    title: "Payment confirmed!",
    message: "Your payment is complete and your ticket is booked.",
    icon: CheckCircle2,
    tone: "border-success/30 bg-success/10 text-success",
    duration: 6500
  },
  cancelled: {
    title: "Checkout cancelled",
    message: "Your seat hold will expire automatically.",
    icon: CircleAlert,
    tone: "border-warning/30 bg-warning/10 text-warning",
    duration: 5000
  },
  processing: {
    title: "Payment is processing",
    message: "Your payment status will update as soon as Stripe confirms it.",
    icon: LoaderCircle,
    tone: "border-info/30 bg-info/10 text-info",
    duration: 6500
  },
  "verification-failed": {
    title: "Could not verify payment",
    message: "Please check the payment reference below or contact support.",
    icon: CircleX,
    tone: "border-error/30 bg-error/10 text-error",
    duration: 6500
  }
} as const;

type CheckoutNotice = keyof typeof checkoutNotices;

function isCheckoutNotice(value: string): value is CheckoutNotice {
  return Object.prototype.hasOwnProperty.call(checkoutNotices, value);
}

export function PaymentCheckoutToast({ checkout }: { checkout?: string }) {
  const router = useRouter();
  const notifiedCheckout = useRef<string | null>(null);

  useEffect(() => {
    if (!checkout || !isCheckoutNotice(checkout) || notifiedCheckout.current === checkout) return;

    notifiedCheckout.current = checkout;
    const notice = checkoutNotices[checkout];
    const Icon = notice.icon;

    toast.custom(
      (currentToast) => (
        <div
          role={checkout === "verification-failed" ? "alert" : "status"}
          aria-live={checkout === "verification-failed" ? "assertive" : "polite"}
          className="flex w-[min(25rem,calc(100vw-2rem))] items-start gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-2xl"
          style={{
            opacity: currentToast.visible ? 1 : 0,
            transform: currentToast.visible ? "translateY(0)" : "translateY(-8px)",
            transition: "opacity 200ms ease, transform 200ms ease"
          }}
        >
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${notice.tone}`}>
            <Icon size={22} className={checkout === "processing" ? "animate-spin" : undefined} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-base-content">{notice.title}</span>
            <span className="mt-1 block text-sm leading-5 text-base-content/65">{notice.message}</span>
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-xs -mr-1 -mt-1 shrink-0"
            aria-label="Dismiss notification"
            onClick={() => toast.dismiss(currentToast.id)}
          >
            <X size={15} />
          </button>
        </div>
      ),
      { duration: notice.duration }
    );
    router.replace("/dashboard/payments", { scroll: false });
  }, [checkout, router]);

  return null;
}
