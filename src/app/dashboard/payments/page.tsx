import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CreditCard, ExternalLink, ReceiptText, Search, ShieldCheck } from "lucide-react";
import { PaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/current-user";
import { getCurrencyMinorUnitDigits } from "@/lib/currency";
import { db } from "@/lib/prisma";
import { PaymentCheckoutToast } from "@/components/dashboard/payment-checkout-toast";

function formatAmount(amount: number, currency: string) {
  const code = currency.toUpperCase();
  const fractionDigits = getCurrencyMinorUnitDigits(code);
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(amount / (10 ** fractionDigits));
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value);
}

function statusStyle(status: PaymentStatus) {
  if (status === PaymentStatus.SUCCEEDED) return "badge-success";
  if (status === PaymentStatus.PENDING) return "badge-warning";
  if (status === PaymentStatus.FAILED || status === PaymentStatus.EXPIRED || status === PaymentStatus.CANCELLED) return "badge-error";
  return "badge-ghost";
}

export default async function PaymentsPage({
  searchParams
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/payments");
  const userId = user.id;
  if (user.role === "SELLER" || user.role === "OPERATOR") redirect("/dashboard");

  const payments = await db.payment.findMany({
    where: { booking: { is: { userId } } },
    orderBy: { createdAt: "desc" },
    include: {
      booking: {
        include: {
          ticket: {
            include: { route: true, operator: true }
          }
        }
      }
    }
  });

  return (
    <div className="mx-auto max-w-5xl">
      <PaymentCheckoutToast checkout={params.checkout} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Secure transactions</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Payment history</h1>
          <p className="mt-2 text-sm text-base-content/55">Review payment status and Stripe references for your tickets.</p>
        </div>
        <span className="badge badge-info px-3 py-4">{payments.length} {payments.length === 1 ? "payment" : "payments"}</span>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-base-content/65">
        <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={18} />
        Card details are handled by Stripe Checkout and are never stored by TicketFlow. This page only shows payment and booking references.
      </div>

      {payments.length === 0 ? (
        <section className="mt-6 rounded-2xl border border-dashed border-base-300 bg-base-100 px-5 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><ReceiptText size={24} /></span>
          <h2 className="mt-4 text-xl font-bold">No payment records yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/55">Payments and ticket receipts will appear here after you start checkout.</p>
          <Link href="/search" className="btn btn-primary mt-5 gap-2"><Search size={16} /> Find a bus</Link>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {payments.map((payment) => {
            const booking = payment.booking;
            const canResume = payment.status === PaymentStatus.PENDING &&
              payment.checkoutUrl &&
              payment.expiresAt &&
              payment.expiresAt > new Date();
            const reference = payment.paymentIntentId ?? payment.checkoutSessionId ?? payment.id;
            return (
              <article key={payment.id} className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 p-4 sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><CreditCard size={20} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{booking.bookingCode}</p>
                      <p className="mt-1 text-xs text-base-content/50">Payment created {formatDate(payment.createdAt)}</p>
                    </div>
                  </div>
                  <span className={`badge ${statusStyle(payment.status)}`}>{payment.status.toLowerCase()}</span>
                </div>
                <div className="grid gap-5 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-base-content/55">{booking.ticket.operator.companyName} · {booking.ticket.busName}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-lg font-black">
                      <span>{booking.ticket.route.origin}</span><ArrowRight size={15} className="text-primary" /><span>{booking.ticket.route.destination}</span>
                    </p>
                    <div className="mt-3 grid gap-1 text-xs text-base-content/55 sm:grid-cols-2">
                      <p>Provider: <span className="font-semibold uppercase">{payment.provider}</span></p>
                      <p>Currency: <span className="font-semibold uppercase">{payment.currency}</span></p>
                      <p className="break-all sm:col-span-2">Reference: <span className="font-mono">{reference}</span></p>
                      {payment.paidAt && <p className="sm:col-span-2">Paid: {formatDate(payment.paidAt)}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-base-content/50">{payment.status === PaymentStatus.SUCCEEDED ? "Amount paid" : "Amount"}</p>
                      <p className="text-xl font-black text-primary">{formatAmount(payment.amount, payment.currency)}</p>
                    </div>
                    {canResume && (
                      <a href={payment.checkoutUrl!} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm gap-2">
                        Continue checkout <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
