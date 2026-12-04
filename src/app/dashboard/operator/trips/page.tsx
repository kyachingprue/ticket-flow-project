import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowLeft, Route } from "lucide-react";
import Link from "next/link";
import { TripInventoryManager } from "@/components/dashboard/trip-inventory-manager";
import { db } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { operatorWorkspaceSlugs } from "@/lib/operator-workspace";
import { getStripeCurrency } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Routes & schedules | TicketFlow",
  description: "Create operator routes, publish bus schedules, and manage live trip inventory."
};

export default async function OperatorTripsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/operator/trips");
  if (user.role !== "OPERATOR") redirect("/dashboard");

  const displayName = user.name?.trim() || user.email?.split("@")[0] || "Operator";
  const operatorSlugs = operatorWorkspaceSlugs(user.id, "OPERATOR");
  const [operator, trips] = await Promise.all([
    db.operator.findFirst({
      where: { slug: { in: operatorSlugs } },
      select: { companyName: true }
    }),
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
    })
  ]);
  const inventory = trips.map(({ bookings, ...ticket }) => ({
    ...ticket,
    soldSeats: bookings.reduce((count, booking) => count + booking.seatNumbers.length, 0)
  }));

  return (
    <div className="mx-auto max-w-7xl">
      <header className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 shadow-sm">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-5 p-6 sm:p-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Route size={15} /> Fleet operations
            </p>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Routes & schedules</h1>
            <p className="mt-2 text-sm leading-6 text-base-content/60">
              Build a route, set departure times and fares, then monitor seat availability from one workspace.
            </p>
          </div>
          <Link href="/dashboard" className="btn btn-ghost btn-sm gap-2"><ArrowLeft size={15} /> Operations overview</Link>
        </div>
      </header>

      <div className="mt-6">
        <TripInventoryManager
          trips={inventory}
          needsOperator={!operator}
          suggestedCompanyName={operator?.companyName ?? `${displayName} Transport`}
          fareCurrency={getStripeCurrency().toUpperCase()}
          createTripUrl="/api/dashboard/trips"
        />
      </div>
    </div>
  );
}
