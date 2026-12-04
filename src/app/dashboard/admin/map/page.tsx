import type { Metadata } from "next";
import { AdminRouteMap } from "@/components/dashboard/admin/admin-route-map";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Bangladesh route map | TicketFlow",
  description: "Explore platform bus routes and trip activity on an OpenStreetMap of Bangladesh."
};

export default async function AdminRouteMapPage() {
  await requireAdminUser("/dashboard/admin/map");

  const tickets = await db.ticket.findMany({
    orderBy: [{ departureAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      busName: true,
      busType: true,
      departureAt: true,
      status: true,
      route: { select: { origin: true, destination: true } },
      operator: { select: { companyName: true } }
    }
  });

  return (
    <AdminRouteMap
      trips={tickets.map((ticket) => ({
        ...ticket,
        departureAt: ticket.departureAt.toISOString()
      }))}
    />
  );
}
