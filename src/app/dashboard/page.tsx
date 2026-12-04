import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  BusFront,
  CalendarCheck,
  ChartNoAxesCombined,
  CircleDollarSign,
  CreditCard,
  Search,
  Plus,
  Clock3,
  UserRound,
  Ticket,
  TicketCheck,
  TrendingUp,
  Users
} from "lucide-react";
import { BookingStatus, Prisma, Role } from "@prisma/client";
import { SellerSalesChart, type SellerMonthlySales } from "@/components/dashboard/seller-sales-chart";
import { formatCurrencyMinorAmount, getCurrencyMinorUnitMultiplier } from "@/lib/currency";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { operatorWorkspaceSlugs, type OperatorWorkspaceRole } from "@/lib/operator-workspace";
import { money } from "@/lib/utils";

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(value);
}

function isDatabaseConnectionError(error: unknown) {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  return ["P1001", "P1002", "P1008", "P1017", "P2024"].includes(String(error.code));
}

async function OperatorDashboardOverview({
  name,
  userId,
  role
}: {
  name: string;
  userId: string;
  role: OperatorWorkspaceRole;
}) {
  const isSeller = role === "SELLER";
  const workspaceLabel = isSeller ? "Seller" : "Operator";
  const tripsHref = isSeller ? "/dashboard/seller/tickets" : "/dashboard/operator/trips";
  const now = new Date();
  const chartStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      year: date.getFullYear(),
      monthNumber: date.getMonth(),
      month: new Intl.DateTimeFormat("en-BD", { month: "short" }).format(date),
      revenue: 0
    };
  });
  const operatorSlugs = operatorWorkspaceSlugs(userId, role);
  const [tripCount, upcomingTrips, bookingStats, paidPayments, recentBookings, platformUserStats, platformPeople, sellerOperators, platformPayments, operatorTrips] = await Promise.all([
    db.ticket.count({ where: { operator: { is: { slug: { in: operatorSlugs } } } } }),
    db.ticket.findMany({
      where: {
        operator: { is: { slug: { in: operatorSlugs } } },
        status: { in: ["SCHEDULED", "BOARDING"] },
        departureAt: { gte: now }
      },
      include: {
        route: { select: { origin: true, destination: true } },
        bookings: { where: { status: "CONFIRMED" }, select: { seatNumbers: true } }
      },
      orderBy: { departureAt: "asc" },
      take: 4
    }),
    db.booking.groupBy({
      by: ["status"],
      where: { ticket: { is: { operator: { is: { slug: { in: operatorSlugs } } } } } },
      _count: { _all: true }
    }),
    db.payment.findMany({
      where: {
        status: "SUCCEEDED",
        booking: { is: { ticket: { is: { operator: { is: { slug: { in: operatorSlugs } } } } } } }
      },
      select: { amount: true, currency: true, paidAt: true }
    }),
    db.booking.findMany({
      where: { ticket: { is: { operator: { is: { slug: { in: operatorSlugs } } } } } },
      include: { ticket: { include: { route: { select: { origin: true, destination: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 5
    }),
    role === "OPERATOR"
      ? db.user.groupBy({ by: ["role"], _count: { _all: true } })
      : Promise.resolve([]),
    role === "OPERATOR"
      ? db.user.findMany({
        where: { role: { in: [Role.PASSENGER, Role.SELLER] } },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          role: true,
          createdAt: true,
          _count: { select: { bookings: true } }
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 20
      })
      : Promise.resolve([]),
    role === "OPERATOR"
      ? db.operator.findMany({
        where: { ownerId: { not: null } },
        select: {
          ownerId: true,
          companyName: true,
          _count: { select: { tickets: true } }
        }
      })
      : Promise.resolve([]),
    role === "OPERATOR"
      ? db.payment.findMany({
        where: { booking: { is: { user: { is: { role: { in: [Role.PASSENGER, Role.SELLER] } } } } } },
        include: {
          booking: {
            select: {
              bookingCode: true,
              passengerName: true,
              passengerEmail: true,
              passengerPhone: true,
              seatNumbers: true,
              status: true,
              user: { select: { name: true, email: true, role: true } },
              ticket: { select: { route: { select: { origin: true, destination: true } } } }
            }
          }
        },
        orderBy: { createdAt: "desc" },
        take: 50
      })
      : Promise.resolve([]),
    role === "OPERATOR"
      ? db.ticket.findMany({
        where: { operator: { is: { slug: { in: operatorWorkspaceSlugs(userId, "OPERATOR") } } } },
        include: {
          route: { select: { origin: true, destination: true } },
          bookings: { where: { status: "CONFIRMED" }, select: { seatNumbers: true } }
        },
        orderBy: { departureAt: "desc" },
        take: 20
      })
      : Promise.resolve([])
  ]);
  const revenueByCurrency = new Map<string, number>();
  for (const payment of paidPayments) {
    const currency = payment.currency.toUpperCase();
    revenueByCurrency.set(currency, (revenueByCurrency.get(currency) ?? 0) + payment.amount);
  }
  const revenueSummary = Array.from(revenueByCurrency, ([currency, amount]) => formatCurrencyMinorAmount(amount, currency));
  const revenueValue = revenueSummary.length > 1
    ? "Multiple"
    : revenueSummary[0] ?? formatCurrencyMinorAmount(0, "BDT");
  const chartCurrency = paidPayments[0]?.currency ?? "bdt";
  for (const payment of paidPayments) {
    if (
      !payment.paidAt ||
      payment.paidAt < chartStart ||
      payment.currency.toUpperCase() !== chartCurrency.toUpperCase()
    ) continue;
    const month = months.find((item) => item.year === payment.paidAt!.getFullYear() && item.monthNumber === payment.paidAt!.getMonth());
    if (month) month.revenue += payment.amount / getCurrencyMinorUnitMultiplier(payment.currency);
  }
  const monthlySales: SellerMonthlySales[] = months.map(({ month, revenue }) => ({ month, revenue: Math.round(revenue) }));
  const confirmedBookings = bookingStats.find((group) => group.status === BookingStatus.CONFIRMED)?._count._all ?? 0;
  const pendingBookings = bookingStats.find((group) => group.status === BookingStatus.PENDING)?._count._all ?? 0;
  const platformUserCount = platformUserStats.reduce((total, group) => total + group._count._all, 0);
  const platformRoleCount = (userRole: string) =>
    platformUserStats.find((group) => group.role === userRole)?._count._all ?? 0;
  const passengerRevenueByCurrency = new Map<string, number>();
  let soldTicketCount = 0;
  for (const payment of platformPayments) {
    if (payment.status !== "SUCCEEDED" || payment.booking.user.role !== Role.PASSENGER) continue;
    const currency = payment.currency.toUpperCase();
    passengerRevenueByCurrency.set(currency, (passengerRevenueByCurrency.get(currency) ?? 0) + payment.amount);
  }
  if (role === "OPERATOR") {
    soldTicketCount = operatorTrips.reduce((total, trip) =>
      total + trip.bookings.reduce((tripTotal, booking) => tripTotal + booking.seatNumbers.length, 0),
    0);
  }
  const formatRevenueSummary = (totals: Map<string, number>) =>
    totals.size === 0
      ? formatCurrencyMinorAmount(0, "BDT")
      : Array.from(totals, ([currency, amount]) => formatCurrencyMinorAmount(amount, currency)).join(" · ");
  const metrics = [
    {
      label: "Operator payment",
      value: revenueValue,
      icon: CircleDollarSign,
      tone: "text-success bg-success/10",
      detail: "Successfully settled operator sales"
    },
    { label: "Tickets created", value: tripCount.toLocaleString("en-BD"), icon: BusFront, tone: "text-secondary bg-secondary/10", detail: "All trips created in this workspace" },
    { label: "Sold tickets", value: role === "OPERATOR" ? soldTicketCount.toLocaleString("en-BD") : confirmedBookings.toLocaleString("en-BD"), icon: TicketCheck, tone: "text-primary bg-primary/10", detail: "Confirmed seats sold" },
    { label: "Pending bookings", value: pendingBookings.toLocaleString("en-BD"), icon: Clock3, tone: "text-warning bg-warning/10", detail: "Awaiting confirmation" },
    ...(role === "OPERATOR" ? [{
      label: "Platform accounts",
      value: platformUserCount.toLocaleString("en-BD"),
      icon: Users,
      tone: "text-info bg-info/10",
      detail: `${platformRoleCount("PASSENGER")} passengers · ${platformRoleCount("SELLER")} sellers · ${platformRoleCount("OPERATOR")} operators · ${platformRoleCount("ADMIN")} admins`
    }, {
      label: "Passenger payments",
      value: formatRevenueSummary(passengerRevenueByCurrency),
      icon: CreditCard,
      tone: "text-primary bg-primary/10",
      detail: "Successful passenger payments"
    }] : [])
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 shadow-sm">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <BriefcaseBusiness size={15} /> {workspaceLabel} workspace
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Good day, {name}</h1>
            <p className="mt-3 text-sm leading-6 text-base-content/60 sm:text-base">
              Your operations at a glance. Manage your routes, follow paid sales, and keep every trip moving.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/reports" className="btn btn-ghost gap-2"><ChartNoAxesCombined size={17} /> View reports</Link>
            <Link href={tripsHref} className="btn btn-primary gap-2"><Plus size={17} /> Create a trip</Link>
          </div>
        </div>
      </section>

      <section aria-label={`${workspaceLabel} business metrics`} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tone, detail }) => (
          <article key={label} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{label}</p>
              <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
            </div>
            <p className="mt-4 text-3xl font-black tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-base-content/45">{detail}</p>
          </article>
        ))}
      </section>

      {role === "OPERATOR" && (
        <>
          <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">Account directory</p>
                <h2 className="mt-1 text-xl font-black">Passenger & seller information</h2>
              </div>
              <Link href="/dashboard/operator/people" className="btn btn-ghost btn-sm gap-2">View all accounts <ArrowRight size={15} /></Link>
            </div>
            {platformPeople.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/55">No passenger or seller accounts found.</p>
            ) : (
              <div className="mt-5 max-w-full overflow-x-auto rounded-xl border border-base-300 lg:overflow-x-hidden">
                <table className="table table-zebra w-full min-w-[52rem] table-fixed lg:min-w-0">
                  <thead><tr><th className="w-[24%]">Account</th><th className="w-[22%]">Contact</th><th className="w-[12%]">Role</th><th className="w-[10%]">Bookings</th><th className="w-[14%]">Tickets created</th><th className="w-[18%]">Joined</th></tr></thead>
                  <tbody>
                    {platformPeople.map((person) => {
                      const sellerOperator = person.role === Role.SELLER
                        ? sellerOperators.find((operator) => operator.ownerId === person.id)
                        : null;
                      return (
                        <tr key={person.id}>
                          <td className="overflow-hidden"><p className="truncate font-semibold">{person.name?.trim() || "Unnamed account"}</p><p className="truncate text-xs text-base-content/50">{person.email ?? "No email"}</p></td>
                          <td className="overflow-hidden"><p className="truncate">{person.phone || "No phone"}</p><p className="truncate text-xs text-base-content/50">{person.address || "No address"}</p></td>
                          <td><span className={`badge badge-sm ${person.role === Role.SELLER ? "badge-secondary" : "badge-primary"} badge-outline`}>{person.role.toLowerCase()}</span></td>
                          <td className="whitespace-nowrap">{person._count.bookings.toLocaleString("en-BD")}</td>
                          <td className="whitespace-nowrap">{person.role === Role.SELLER ? (sellerOperator?._count.tickets ?? 0).toLocaleString("en-BD") : "—"}</td>
                          <td className="whitespace-nowrap text-xs text-base-content/60">{formatDate(person.createdAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-base-content/45">Read-only account data. Account deletion and role changes are restricted to administrators.</p>
          </section>

          <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">All transactions</p>
                <h2 className="mt-1 text-xl font-black">Passenger & seller payments</h2>
              </div>
              <span className="badge badge-info px-3 py-3">{platformPayments.length} recent records</span>
            </div>
            {platformPayments.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/55">No passenger or seller payment records found.</p>
            ) : (
              <div className="mt-5 max-w-full overflow-x-auto rounded-xl border border-base-300 lg:overflow-x-hidden">
                <table className="table table-zebra w-full min-w-[52rem] table-fixed lg:min-w-0">
                  <thead><tr><th className="w-[22%]">Payer</th><th className="w-[19%]">Booking / route</th><th className="w-[15%]">Payment date</th><th className="w-[17%]">Reference</th><th className="w-[15%]">Amount</th><th className="w-[12%]">Status</th></tr></thead>
                  <tbody>
                    {platformPayments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="overflow-hidden">
                          <p className="truncate font-semibold">{payment.booking.passengerName || payment.booking.user.name || "Unnamed passenger"}</p>
                          <p className="truncate text-xs text-base-content/50">{payment.booking.passengerEmail || payment.booking.user.email || "No email"}</p>
                          <p className="truncate text-xs text-base-content/40">{payment.booking.passengerPhone || "No phone"} · {payment.booking.user.role.toLowerCase()}</p>
                        </td>
                        <td className="overflow-hidden"><p className="truncate font-mono text-xs font-semibold">{payment.booking.bookingCode}</p><p className="truncate text-xs text-base-content/50">{payment.booking.ticket.route.origin} <ArrowRight className="mx-1 inline" size={12} /> {payment.booking.ticket.route.destination}</p></td>
                        <td className="whitespace-nowrap text-xs">{formatDate(payment.createdAt)}</td>
                        <td className="truncate font-mono text-xs">{payment.paymentIntentId ?? payment.checkoutSessionId ?? payment.id}</td>
                        <td className="whitespace-nowrap text-sm font-semibold">{formatCurrencyMinorAmount(payment.amount, payment.currency)}</td>
                        <td><span className={`badge badge-sm ${payment.status === "SUCCEEDED" ? "badge-success" : payment.status === "PENDING" ? "badge-warning" : payment.status === "REFUNDED" ? "badge-info" : "badge-ghost"}`}>{payment.status.toLowerCase()}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">Operator inventory</p>
                <h2 className="mt-1 text-xl font-black">Tickets created by this operator</h2>
              </div>
              <Link href="/dashboard/operator/trips" className="btn btn-ghost btn-sm gap-2">Manage tickets <ArrowRight size={15} /></Link>
            </div>
            {operatorTrips.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/55">No tickets have been created by this operator.</p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="table table-zebra">
                  <thead><tr><th>Trip</th><th>Departure</th><th>Fare</th><th>Seats sold</th><th>Status</th></tr></thead>
                  <tbody>
                    {operatorTrips.map((trip) => {
                      const sold = trip.bookings.reduce((count, booking) => count + booking.seatNumbers.length, 0);
                      return (
                        <tr key={trip.id}>
                          <td><p className="font-semibold">{trip.route.origin} <ArrowRight className="mx-1 inline" size={12} /> {trip.route.destination}</p><p className="mt-1 text-xs text-base-content/50">{trip.busName} · {trip.busType}</p></td>
                          <td className="whitespace-nowrap">{formatDate(trip.departureAt)}</td>
                          <td className="whitespace-nowrap font-semibold">{trip.fare.toLocaleString("en-BD")}</td>
                          <td>{sold} / {trip.totalSeats}</td>
                          <td><span className="badge badge-ghost">{trip.status.toLowerCase()}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Revenue overview</p>
              <h2 className="mt-1 text-xl font-black">Paid ticket sales</h2>
            </div>
            <Link href="/dashboard/reports" className="btn btn-ghost btn-sm gap-2">Full report <ArrowRight size={15} /></Link>
          </div>
          <p className="mt-2 text-xs text-base-content/50">{chartCurrency.toUpperCase()} · last six months</p>
          <div className="mt-4"><SellerSalesChart data={monthlySales} /></div>
        </section>

        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Next departures</p>
              <h2 className="mt-1 text-xl font-black">Upcoming trips</h2>
            </div>
            <Link href={tripsHref} className="btn btn-ghost btn-sm gap-1" aria-label="Manage trip inventory"><ArrowRight size={16} /></Link>
          </div>
          {upcomingTrips.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-base-300 px-4 py-8 text-center">
              <BusFront className="mx-auto text-base-content/35" size={24} />
              <p className="mt-3 text-sm font-semibold">No trips on the schedule</p>
              <Link href={tripsHref} className="btn btn-primary btn-sm mt-4">Add your first trip</Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-base-300">
              {upcomingTrips.map((trip) => {
                const sold = trip.bookings.reduce((count, booking) => count + booking.seatNumbers.length, 0);
                return (
                  <li key={trip.id} className="py-4 first:pt-1 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{trip.route.origin} <ArrowRight className="mx-1 inline" size={13} /> {trip.route.destination}</p>
                        <p className="mt-1 truncate text-xs text-base-content/50">{trip.busName} · {formatDate(trip.departureAt)}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">{trip.totalSeats - sold} open</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-base-200">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.round((sold / trip.totalSeats) * 100))}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">Latest activity</p>
            <h2 className="mt-1 text-xl font-black">Recent bookings</h2>
          </div>
          <Link href="/dashboard/reports" className="btn btn-ghost btn-sm gap-2">Open reports <ArrowRight size={15} /></Link>
        </div>
        {recentBookings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/55">
            New bookings will appear here after customers reserve a seat on your trips.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Booking reference</th><th>Route</th><th>Booked</th><th>Status</th></tr></thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="font-mono text-xs font-semibold">{booking.bookingCode}</td>
                    <td>{booking.ticket.route.origin} <ArrowRight className="mx-1 inline" size={13} /> {booking.ticket.route.destination}</td>
                    <td className="whitespace-nowrap">{formatDate(booking.createdAt)}</td>
                    <td><span className={`badge ${booking.status === BookingStatus.CONFIRMED ? "badge-success" : booking.status === BookingStatus.PENDING ? "badge-warning" : "badge-ghost"}`}>{booking.status.toLowerCase()}</span></td>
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

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard");
  const userId = user.id;
  const role = user.role;
  if (role === "ADMIN") redirect("/dashboard/admin");
  if (role === "SELLER" || role === "OPERATOR") {
    const name = user.name?.trim() || user.email?.split("@")[0] || (role === "SELLER" ? "Seller" : "Operator");
    return <OperatorDashboardOverview name={name} userId={userId} role={role} />;
  }
  const name = user.name?.trim() || user.email?.split("@")[0] || "Traveler";

  const now = new Date();
  const upcomingWhere: Prisma.BookingWhereInput = {
    userId,
    status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
    ticket: { is: { departureAt: { gte: now } } }
  };
  const dashboardData = await Promise.all([
    db.booking.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true },
      _sum: { totalAmount: true }
    }),
    db.booking.count({ where: upcomingWhere }),
    db.booking.findMany({
      where: upcomingWhere,
      orderBy: { ticket: { departureAt: "asc" } },
      take: 3,
      include: {
        ticket: {
          include: {
            route: true,
            operator: true
          }
        }
      }
    })
  ]).catch((error: unknown) => {
    console.error("Could not load dashboard booking data.", error);
    if (isDatabaseConnectionError(error)) return null;
    throw error;
  });

  if (!dashboardData) {
    return (
      <section role="alert" className="mx-auto max-w-3xl rounded-2xl border border-warning/30 bg-base-100 p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold text-warning">Database temporarily unavailable</p>
        <h1 className="mt-2 text-2xl font-black">Your login is still active</h1>
        <p className="mt-2 text-sm leading-6 text-base-content/60">
          We couldn’t reach the booking database right now, so dashboard totals aren’t available. Your account and bookings haven’t been changed.
        </p>
        <a href="/dashboard" className="btn btn-primary btn-sm mt-5">Try again</a>
      </section>
    );
  }

  const [bookingStats, upcomingCount, upcomingBookings] = dashboardData;
  const confirmedStats = bookingStats.find((group) => group.status === BookingStatus.CONFIRMED);
  const totalBookings = bookingStats.reduce((total, group) => total + group._count._all, 0);
  const confirmedBookings = confirmedStats?._count._all ?? 0;
  const totalSpent = confirmedStats?._sum.totalAmount ?? 0;

  const metrics = [
    { label: "My bookings", value: totalBookings, icon: Ticket, tone: "text-primary bg-primary/10" },
    { label: "Confirmed tickets", value: confirmedBookings, icon: CalendarCheck, tone: "text-success bg-success/10" },
    { label: "Upcoming journeys", value: upcomingCount, icon: TrendingUp, tone: "text-secondary bg-secondary/10" },
    { label: "Total spent", value: money(totalSpent), icon: CircleDollarSign, tone: "text-warning bg-warning/10" }
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 shadow-sm">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div aria-hidden="true" className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <BusFront size={15} /> Passenger workspace
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Welcome aboard, {name}</h1>
            <p className="mt-3 text-sm leading-6 text-base-content/60 sm:text-base">
              Keep your bookings close, check upcoming journeys, and find your next ticket from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/bookings" className="btn btn-ghost gap-2">
              <Ticket size={17} /> My bookings
            </Link>
            <Link href="/dashboard/tickets" className="btn btn-primary gap-2">
              <Search size={17} /> Find tickets <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Your booking summary" className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-base-300 bg-linear-to-br from-base-100 to-primary/3 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{label}</p>
              <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
            </div>
            <p className="mt-4 text-3xl font-black tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-base-content/45">From your account</p>
          </article>
        ))}
      </section>

      <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(17rem,0.8fr)]">
        <section className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Coming up</p>
              <h2 className="mt-1 text-xl font-black">Upcoming journeys</h2>
            </div>
            <Link href="/dashboard/bookings" className="btn btn-ghost btn-sm gap-2">
              All bookings <ArrowRight size={15} />
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-base-300 bg-base-200/50 px-5 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Ticket size={21} /></span>
              <h3 className="mt-3 font-bold">No upcoming trips yet</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-base-content/55">Search available routes and your confirmed bookings will show up here.</p>
              <Link href="/dashboard/tickets" className="btn btn-primary btn-sm mt-4 gap-2"><Search size={15} /> Explore tickets</Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-base-300">
              {upcomingBookings.map((booking) => (
                <li key={booking.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Ticket size={19} /></span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{booking.ticket.route.origin} <ArrowRight className="mx-1 inline" size={14} /> {booking.ticket.route.destination}</p>
                      <p className="mt-1 truncate text-sm text-base-content/55">{booking.ticket.operator.companyName} · {booking.bookingCode}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-semibold">{formatDate(booking.ticket.departureAt)}</p>
                    <p className="mt-1 text-xs text-base-content/50">{booking.seatNumbers.length} {booking.seatNumbers.length === 1 ? "seat" : "seats"} · {booking.status.toLowerCase()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <p className="text-sm font-semibold text-primary">Travel shortcuts</p>
          <h2 className="mt-1 text-xl font-black">Everything in reach</h2>
          <div className="mt-5 space-y-3">
            <Link href="/dashboard/tickets" className="flex items-center justify-between rounded-xl bg-primary p-4 text-primary-content transition hover:brightness-105">
              <span className="flex items-center gap-3 font-bold"><Search size={18} /> Find available tickets</span>
              <ArrowRight size={17} />
            </Link>
            <Link href="/dashboard/bookings" className="flex items-center justify-between rounded-xl border border-base-300 p-4 font-semibold transition hover:border-primary/40 hover:bg-base-200">
              <span className="flex items-center gap-3"><Ticket size={18} className="text-primary" /> Review my bookings</span>
              <ArrowRight size={17} className="text-base-content/45" />
            </Link>
            <Link href="/dashboard/payments" className="flex items-center justify-between rounded-xl border border-base-300 p-4 font-semibold transition hover:border-primary/40 hover:bg-base-200">
              <span className="flex items-center gap-3"><CreditCard size={18} className="text-primary" /> Payment history</span>
              <ArrowRight size={17} className="text-base-content/45" />
            </Link>
            <Link href="/dashboard/profile" className="flex items-center justify-between rounded-xl border border-base-300 p-4 font-semibold transition hover:border-primary/40 hover:bg-base-200">
              <span className="flex items-center gap-3"><UserRound size={18} className="text-primary" /> Profile settings</span>
              <ArrowRight size={17} className="text-base-content/45" />
            </Link>
          </div>
          <p className="mt-5 text-xs leading-5 text-base-content/45">Booking details are private to your account. Contact the operator for changes to a confirmed journey.</p>
        </aside>
      </div>
    </div>
  );
}
