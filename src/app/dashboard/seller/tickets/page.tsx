import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { TripInventoryManager } from "@/components/dashboard/trip-inventory-manager";
import { db } from "@/lib/prisma";
import { operatorWorkspaceSlugs } from "@/lib/operator-workspace";
import { getStripeCurrency } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Ticket inventory | TicketFlow",
  description: "Create bus trips and manage your seller ticket inventory."
};

export default async function SellerTicketsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/seller/tickets");
  if (user.role !== "SELLER") redirect("/dashboard");

  const operatorSlugs = operatorWorkspaceSlugs(user.id, "SELLER");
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
  const displayName = user.name?.trim() || user.email?.split("@")[0] || "Seller";
  const sellerTrips = trips.map(({ bookings, ...ticket }) => ({
    ...ticket,
    soldSeats: bookings.reduce((total, booking) => total + booking.seatNumbers.length, 0)
  }));

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-6">
        <p className="text-sm font-semibold text-primary">Seller workspace</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Ticket inventory</h1>
        <p className="mt-2 text-sm text-base-content/55">Create routes and schedules, then keep an eye on seats sold and availability.</p>
      </header>
      <TripInventoryManager
        trips={sellerTrips}
        needsOperator={!operator}
        suggestedCompanyName={operator?.companyName ?? `${displayName} Transport`}
        fareCurrency={getStripeCurrency().toUpperCase()}
        createTripUrl="/api/dashboard/trips"
      />
    </div>
  );
}
