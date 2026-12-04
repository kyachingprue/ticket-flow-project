import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BusFront,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  TicketCheck,
  UsersRound
} from "lucide-react";
import { BookingStatus, PaymentStatus, Role } from "@prisma/client";
import { formatCurrencyMinorAmount } from "@/lib/currency";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";
import { money } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin overview | TicketFlow",
  description: "Platform-wide account, booking, trip, and payment oversight."
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value);
}

function roleCount(groups: Array<{ role: Role; _count: { _all: number } }>, role: Role) {
  return groups.find((group) => group.role === role)?._count._all ?? 0;
}

function bookingStatusClass(status: BookingStatus) {
  if (status === BookingStatus.CONFIRMED) return "badge-success";
  if (status === BookingStatus.PENDING) return "badge-warning";
  if (status === BookingStatus.REFUNDED) return "badge-info";
  return "badge-ghost";
}

export default async function AdminOverviewPage() {
  const admin = await requireAdminUser("/dashboard/admin");
  const [userGroups, bookingGroups, paidByCurrency, tripCount, operatorCount, paymentCount, recentBookings, recentUsers] =
    await Promise.all([
      db.user.groupBy({ by: ["role"], _count: { _all: true } }),
      db.booking.groupBy({ by: ["status"], _count: { _all: true } }),
      db.payment.groupBy({
        by: ["currency"],
        where: { status: PaymentStatus.SUCCEEDED },
        _sum: { amount: true }
      }),
      db.ticket.count(),
      db.operator.count(),
      db.payment.count(),
      db.booking.findMany({
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          id: true,
          bookingCode: true,
          passengerName: true,
          passengerEmail: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          ticket: {
            select: {
              route: { select: { origin: true, destination: true } },
              operator: { select: { companyName: true } }
            }
          }
        }
      }),
      db.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 4,
        select: { id: true, name: true, email: true, image: true, role: true, createdAt: true }
      })
    ]);

  const totalUsers = userGroups.reduce((total, group) => total + group._count._all, 0);
  const totalBookings = bookingGroups.reduce((total, group) => total + group._count._all, 0);
  const totalRevenue = paidByCurrency
    .filter((group) => group._sum.amount !== null)
    .map((group) => formatCurrencyMinorAmount(group._sum.amount!, group.currency));
  const revenueLabel = totalRevenue.length > 0 ? totalRevenue.join(" · ") : formatCurrencyMinorAmount(0, "BDT");
  const cards = [
    { label: "Total accounts", value: totalUsers, detail: `${roleCount(userGroups, Role.PASSENGER)} passengers · ${roleCount(userGroups, Role.SELLER)} sellers · ${roleCount(userGroups, Role.OPERATOR)} operators`, icon: UsersRound, tone: "text-primary bg-primary/10" },
    { label: "Bookings", value: totalBookings, detail: `${bookingGroups.find((group) => group.status === BookingStatus.CONFIRMED)?._count._all ?? 0} confirmed platform-wide`, icon: TicketCheck, tone: "text-success bg-success/10" },
    { label: "Paid revenue", value: revenueLabel, detail: "Successfully settled · totals by currency", icon: CreditCard, tone: "text-secondary bg-secondary/10" },
    { label: "Trip inventory", value: tripCount, detail: `${operatorCount} registered operators`, icon: BusFront, tone: "text-warning bg-warning/10" },
    { label: "Payment records", value: paymentCount, detail: "Across every booking status", icon: CalendarCheck, tone: "text-info bg-info/10" }
  ];
  const greetingName = admin.name?.trim() || admin.email?.split("@")[0] || "Administrator";

  return (
    <div className="mx-auto max-w-7xl">
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 shadow-sm">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-secondary/15 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <ShieldCheck size={15} /> Platform administration
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Welcome back, {greetingName}</h1>
            <p className="mt-3 text-sm leading-6 text-base-content/60 sm:text-base">
              A live overview of people, bookings, payments, and operator activity across TicketFlow.
            </p>
          </div>
          <Link href="/dashboard/admin/analytics" className="btn btn-primary gap-2">
            <BarChart3 size={17} /> Open analytics <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section aria-label="Platform metrics" className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-5">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{label}</p>
              <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
            </div>
            <p className="mt-4 break-words text-2xl font-black tracking-tight sm:text-3xl">{typeof value === "number" ? value.toLocaleString("en-BD") : value}</p>
            <p className="mt-1 text-xs leading-5 text-base-content/45">{detail}</p>
          </article>
        ))}
      </section>

      <div className="mt-6 grid min-w-0 gap-5 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-primary">Latest activity</p>
              <h2 className="mt-1 text-lg font-black">Recent bookings</h2>
            </div>
            <Link href="/dashboard/admin/bookings" className="btn btn-ghost btn-xs gap-1">View all <ArrowRight size={13} /></Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-base-300 px-4 py-8 text-center text-sm text-base-content/55">
              No bookings yet.
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-base-300">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="flex min-w-0 items-center gap-3 py-3 first:pt-1">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><TicketCheck size={17} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{booking.passengerName}</p>
                    <p className="truncate text-xs text-base-content/55">
                      {booking.ticket.route.origin} <ArrowRight className="mx-1 inline" size={11} /> {booking.ticket.route.destination}
                    </p>
                    <p className="truncate font-mono text-[11px] text-base-content/40">{booking.bookingCode} · {formatDate(booking.createdAt)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold">{money(booking.totalAmount)}</p>
                    <span className={`badge badge-xs mt-1 ${bookingStatusClass(booking.status)}`}>{booking.status.toLowerCase()}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-primary">New accounts</p>
              <h2 className="mt-1 text-lg font-black">Recently joined</h2>
            </div>
            <Link href="/dashboard/admin/users" className="btn btn-ghost btn-xs gap-1">People <ArrowRight size={13} /></Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-base-300 p-5 text-center text-sm text-base-content/55">No new accounts.</p>
          ) : (
            <ul className="mt-4 divide-y divide-base-300">
              {recentUsers.map((person) => (
                <li key={person.id} className="flex min-w-0 items-center gap-3 py-3 first:pt-1">
                  <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary/10 text-xs font-black uppercase text-secondary">
                    {person.image ? (
                      <Image src={person.image} alt="" width={36} height={36} className="h-full w-full object-cover" />
                    ) : (
                      (person.name?.trim() || person.email?.split("@")[0] || "U").slice(0, 1)
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{person.name?.trim() || "Unnamed account"}</p>
                    <p className="truncate text-xs text-base-content/50">{person.email ?? "No email"} · {formatDate(person.createdAt)}</p>
                  </div>
                  <span className="badge badge-ghost shrink-0">{person.role.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
