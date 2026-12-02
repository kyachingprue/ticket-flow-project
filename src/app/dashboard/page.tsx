import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  BusFront,
  CalendarCheck,
  CircleDollarSign,
  CreditCard,
  Search,
  Settings2,
  UserRound,
  Ticket,
  TrendingUp
} from "lucide-react";
import { BookingStatus, Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";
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

function SellerDashboardOverview({ name }: { name: string }) {
  const quickLinks = [
    { href: "/dashboard/profile", label: "Seller profile", description: "Update your account and contact details.", icon: Settings2 },
    { href: "/dashboard/tickets", label: "Find tickets", description: "Browse available bus routes and schedules.", icon: Search },
    { href: "/dashboard/bookings", label: "My bookings", description: "Review tickets booked with your account.", icon: Ticket }
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <section className="overflow-hidden rounded-3xl border border-secondary/20 bg-base-100 shadow-sm">
        <div className="bg-linear-to-br from-secondary/15 via-base-100 to-primary/10 p-6 sm:p-9">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
            <BriefcaseBusiness size={15} /> Seller workspace
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Welcome, {name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-base-content/60 sm:text-base">
            Your dashboard is set up for a seller account. Use these shortcuts to manage your profile and access the current TicketFlow services.
          </p>
        </div>
      </section>

      <section className="mt-7">
        <div>
          <p className="text-sm font-semibold text-secondary">Workspace shortcuts</p>
          <h2 className="mt-1 text-2xl font-black">What would you like to do?</h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {quickLinks.map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} className="group rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary/10 text-secondary"><Icon size={20} /></span>
              <h3 className="mt-4 font-bold">{label}</h3>
              <p className="mt-1 text-sm leading-5 text-base-content/55">{description}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-secondary">
                Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div role="status" className="alert mt-6 border border-base-300 bg-base-100 text-sm text-base-content/65">
        Seller-specific trip and sales management isn’t enabled yet. This view currently provides a separate seller layout and access to existing account services.
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login?callbackUrl=/dashboard");
  if ((session?.user as { role?: string } | undefined)?.role === "SELLER") {
    const name = session?.user?.name?.trim() || session?.user?.email?.split("@")[0] || "Seller";
    return <SellerDashboardOverview name={name} />;
  }
  const name = session?.user?.name?.trim() || session?.user?.email?.split("@")[0] || "Traveler";

  const now = new Date();
  const upcomingWhere: Prisma.BookingWhereInput = {
    userId,
    status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
    trip: { is: { departureAt: { gte: now } } }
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
      orderBy: { trip: { departureAt: "asc" } },
      take: 3,
      include: {
        trip: {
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
                      <p className="truncate font-bold">{booking.trip.route.origin} <ArrowRight className="mx-1 inline" size={14} /> {booking.trip.route.destination}</p>
                      <p className="mt-1 truncate text-sm text-base-content/55">{booking.trip.operator.companyName} · {booking.bookingCode}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-semibold">{formatDate(booking.trip.departureAt)}</p>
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
