import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, BadgeDollarSign, BusFront, CreditCard, TicketCheck } from "lucide-react";
import { PaymentStatus } from "@prisma/client";
import { SellerSalesChart, type SellerMonthlySales } from "@/components/dashboard/seller-sales-chart";
import { SellerReportExport } from "@/components/dashboard/seller-report-export";
import { formatCurrencyMinorAmount, getCurrencyMinorUnitDigits } from "@/lib/currency";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { operatorWorkspaceSlugs, type OperatorWorkspaceRole } from "@/lib/operator-workspace";
import { getStripeCurrency } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Sales & reports | TicketFlow",
  description: "Review operator trip inventory, booking activity, and payment reports."
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(value);
}

function paymentTone(status: PaymentStatus) {
  if (status === PaymentStatus.SUCCEEDED) return "badge-success";
  if (status === PaymentStatus.PENDING) return "badge-warning";
  if (status === PaymentStatus.REFUNDED) return "badge-info";
  return "badge-ghost";
}

function buildMonthlySales(
  payments: Array<{ amount: number; currency: string; paidAt: Date | null }>,
  currency: string
): SellerMonthlySales[] {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      year: date.getFullYear(),
      monthNumber: date.getMonth(),
      month: new Intl.DateTimeFormat("en-BD", { month: "short" }).format(date),
      revenue: 0
    };
  });
  for (const payment of payments) {
    if (!payment.paidAt || payment.currency.toUpperCase() !== currency.toUpperCase()) continue;
    const month = months.find((item) => item.year === payment.paidAt!.getFullYear() && item.monthNumber === payment.paidAt!.getMonth());
    if (!month) continue;
    const digits = getCurrencyMinorUnitDigits(payment.currency);
    month.revenue += payment.amount / (10 ** digits);
  }
  return months.map(({ month, revenue }) => ({ month, revenue: Math.round(revenue) }));
}

export default async function WorkspaceReportsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/reports");
  if (user.role !== "SELLER" && user.role !== "OPERATOR") redirect("/dashboard");
  const role: OperatorWorkspaceRole = user.role;
  const fareCurrency = getStripeCurrency().toUpperCase();
  const operatorSlugs = operatorWorkspaceSlugs(user.id, role);
  const workspaceLabel = role === "SELLER" ? "seller" : "operator";

  const [trips, payments, bookingStats] = await Promise.all([
    db.ticket.findMany({
      where: { operator: { is: { slug: { in: operatorSlugs } } } },
      include: {
        route: { select: { origin: true, destination: true } },
        bookings: {
          where: { status: "CONFIRMED" },
          select: { seatNumbers: true }
        }
      },
      orderBy: { departureAt: "desc" }
    }),
    db.payment.findMany({
      where: { booking: { is: { ticket: { is: { operator: { is: { slug: { in: operatorSlugs } } } } } } } },
      include: {
        booking: {
          include: {
            ticket: {
              include: { route: { select: { origin: true, destination: true } } }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    }),
    db.booking.groupBy({
      by: ["status"],
      where: { ticket: { is: { operator: { is: { slug: { in: operatorSlugs } } } } } },
      _count: { _all: true }
    })
  ]);
  const successfulPayments = payments.filter((payment) => payment.status === PaymentStatus.SUCCEEDED);
  const revenueByCurrency = new Map<string, number>();
  for (const payment of successfulPayments) {
    const currency = payment.currency.toUpperCase();
    revenueByCurrency.set(currency, (revenueByCurrency.get(currency) ?? 0) + payment.amount);
  }
  const revenueSummary = Array.from(revenueByCurrency, ([currency, amount]) => formatCurrencyMinorAmount(amount, currency));
  const revenueValue = revenueSummary.length > 1
    ? "Multiple"
    : revenueSummary[0] ?? formatCurrencyMinorAmount(0, "BDT");
  const chartCurrency = successfulPayments[0]?.currency ?? "bdt";
  const confirmedBookings = bookingStats.find((group) => group.status === "CONFIRMED")?._count._all ?? 0;
  const monthlySales = buildMonthlySales(successfulPayments, chartCurrency);
  const reportPayments = payments.map((payment) => ({
    bookingCode: payment.booking.bookingCode,
    route: `${payment.booking.ticket.route.origin} to ${payment.booking.ticket.route.destination}`,
    amount: formatCurrencyMinorAmount(payment.amount, payment.currency),
    currency: payment.currency.toUpperCase(),
    status: payment.status,
    reference: payment.paymentIntentId ?? payment.checkoutSessionId ?? payment.id,
    createdAt: formatDate(payment.createdAt)
  }));
  const reportTrips = trips.map((trip) => ({
    busName: trip.busName,
    route: `${trip.route.origin} to ${trip.route.destination}`,
    busType: trip.busType,
    departureAt: formatDate(trip.departureAt),
    fare: trip.fare,
    currency: fareCurrency,
    seats: trip.totalSeats,
    status: trip.status
  }));

  const metrics = [
    { title: "Paid revenue", value: revenueValue, icon: BadgeDollarSign, tone: "bg-success/10 text-success" },
    { title: "Payment records", value: payments.length.toLocaleString("en-BD"), icon: CreditCard, tone: "bg-primary/10 text-primary" },
    { title: "Confirmed bookings", value: confirmedBookings.toLocaleString("en-BD"), icon: TicketCheck, tone: "bg-secondary/10 text-secondary" },
    { title: "Published trips", value: trips.length.toLocaleString("en-BD"), icon: BusFront, tone: "bg-warning/10 text-warning" }
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Business intelligence</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Sales & reports</h1>
          <p className="mt-2 text-sm text-base-content/55">A clear view of your inventory, ticket payments, and recent sales activity.</p>
        </div>
        <SellerReportExport payments={reportPayments} trips={reportTrips} fareCurrency={fareCurrency} />
      </header>

      <section aria-label={`${workspaceLabel} business metrics`} className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ title, value, icon: Icon, tone }) => (
          <article key={title} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{title}</p>
              <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
            </div>
            <p className="mt-4 text-3xl font-black tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-base-content/45">
              {title === "Paid revenue"
                ? revenueSummary.length > 1 ? revenueSummary.join(" · ") : "Settled payments only"
                : `Across your ${workspaceLabel} workspace`}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">Last six months</p>
            <h2 className="mt-1 text-xl font-black">Paid revenue trend</h2>
          </div>
          <span className="text-xs text-base-content/50">{chartCurrency.toUpperCase()} · last six months</span>
        </div>
        <div className="mt-4">
          <SellerSalesChart data={monthlySales} />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">{workspaceLabel} inventory</p>
            <h2 className="mt-1 text-xl font-black">Created trips</h2>
          </div>
          <span className="text-sm text-base-content/55">{trips.length} total</span>
        </div>
        {trips.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-9 text-center">
            <p className="font-semibold">No trips published yet</p>
            <p className="mt-1 text-sm text-base-content/55">Create your first trip to start building sales reports.</p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Trip</th><th>Departure</th><th>Fare</th><th>Seats sold</th><th>Status</th></tr></thead>
              <tbody>
                {trips.map((trip) => {
                  const soldSeats = trip.bookings.reduce((count, booking) => count + booking.seatNumbers.length, 0);
                  return (
                    <tr key={trip.id}>
                      <td><p className="font-semibold">{trip.route.origin} <ArrowRight className="mx-1 inline" size={13} /> {trip.route.destination}</p><p className="text-xs text-base-content/50">{trip.busName} · {trip.busType}</p></td>
                      <td className="whitespace-nowrap">{formatDate(trip.departureAt)}</td>
                      <td className="whitespace-nowrap">{fareCurrency} {trip.fare.toLocaleString("en-BD")}</td>
                      <td>{soldSeats} / {trip.totalSeats}</td>
                      <td><span className="badge badge-ghost">{trip.status.toLowerCase()}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">Transactions</p>
            <h2 className="mt-1 text-xl font-black">Payment activity</h2>
          </div>
          <span className="text-sm text-base-content/55">{payments.length} records</span>
        </div>
        {payments.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-9 text-center">
            <CreditCard className="mx-auto text-base-content/35" size={24} />
            <p className="mt-3 font-semibold">No customer payments yet</p>
            <p className="mt-1 text-sm text-base-content/55">Payment status and amounts will appear here as tickets are booked.</p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Booking / route</th><th>Payment date</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td><p className="font-semibold">{payment.booking.bookingCode}</p><p className="text-xs text-base-content/50">{payment.booking.ticket.route.origin} to {payment.booking.ticket.route.destination}</p></td>
                    <td className="whitespace-nowrap">{formatDate(payment.createdAt)}</td>
                    <td className="max-w-40 truncate font-mono text-xs">{payment.paymentIntentId ?? payment.checkoutSessionId ?? payment.id}</td>
                    <td className="whitespace-nowrap font-semibold">{formatCurrencyMinorAmount(payment.amount, payment.currency)}</td>
                    <td><span className={`badge ${paymentTone(payment.status)}`}>{payment.status.toLowerCase()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
