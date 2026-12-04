import type { Metadata } from "next";
import { BarChart3, BusFront, CreditCard, TicketCheck, UsersRound } from "lucide-react";
import { AdminAnalyticsCharts } from "@/components/dashboard/admin/admin-analytics-charts";
import { formatCurrencyMinorAmount, getCurrencyMinorUnitMultiplier } from "@/lib/currency";
import { requireAdminUser } from "@/lib/admin-access";
import { getAdminAnalytics } from "@/lib/admin-analytics";

export const metadata: Metadata = {
  title: "Platform analytics | TicketFlow",
  description: "Revenue, booking, account, and trip analytics for TicketFlow administrators."
};

export default async function AdminAnalyticsPage() {
  await requireAdminUser("/dashboard/admin/analytics");
  const analytics = await getAdminAnalytics();
  const totalBookings = analytics.bookingStatuses.reduce((total, item) => total + item.value, 0);
  const totalUsers = analytics.userRoles.reduce((total, item) => total + item.value, 0);
  const totalTrips = analytics.tripStatuses.reduce((total, item) => total + item.value, 0);
  const paidRevenue = analytics.revenueByCurrency.length > 0
    ? analytics.revenueByCurrency.map(({ currency, amount }) =>
      formatCurrencyMinorAmount(Math.round(amount * getCurrencyMinorUnitMultiplier(currency)), currency)
    ).join(" · ")
    : formatCurrencyMinorAmount(0, "BDT");
  const cards = [
    { title: "Accounts", value: totalUsers, icon: UsersRound, tone: "bg-primary/10 text-primary" },
    { title: "Bookings", value: totalBookings, icon: TicketCheck, tone: "bg-secondary/10 text-secondary" },
    { title: "Trips", value: totalTrips, icon: BusFront, tone: "bg-warning/10 text-warning" },
    { title: "Paid revenue · 12 months", value: paidRevenue, icon: CreditCard, tone: "bg-success/10 text-success" }
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><BarChart3 size={16} /> Business intelligence</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Platform analytics</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/55">Understand paid revenue, booking demand, account growth, and operational status across the entire platform.</p>
        </div>
        <span className="badge badge-ghost px-3 py-3">Updated just now · Dhaka time</span>
      </header>

      <section aria-label="Analytics summary" className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, tone }) => (
          <article key={title} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{title}</p>
              <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
            </div>
            <p className="mt-4 break-words text-2xl font-black tracking-tight sm:text-3xl">{typeof value === "number" ? value.toLocaleString("en-BD") : value}</p>
          </article>
        ))}
      </section>

      <AdminAnalyticsCharts
        revenue={analytics.revenue}
        currencies={analytics.currencies}
        bookings={analytics.bookings}
        newUsers={analytics.newUsers}
        bookingStatuses={analytics.bookingStatuses}
        userRoles={analytics.userRoles}
        tripStatuses={analytics.tripStatuses}
      />
    </div>
  );
}
