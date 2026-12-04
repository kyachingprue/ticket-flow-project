import type { Metadata } from "next";
import { Prisma, TicketStatus } from "@prisma/client";
import { AdminPagination } from "@/components/dashboard/admin-pagination";
import { AdminTripManager } from "@/components/dashboard/admin/admin-trip-manager";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";
import { getStripeCurrency } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "All tickets | TicketFlow",
  description: "Manage all platform bus trips, schedules, fares, and ticket availability."
};

const pageSize = 12;

function isTicketStatus(value: string | undefined): value is TicketStatus {
  return value !== undefined && Object.values(TicketStatus).some((status) => status === value);
}

export default async function AdminTicketsPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  await requireAdminUser("/dashboard/admin/tickets");
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const status = isTicketStatus(params.status) ? params.status : undefined;
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where: Prisma.TicketWhereInput = {
    ...(status ? { status } : {}),
    ...(query ? {
      OR: [
        { busName: { contains: query, mode: "insensitive" } },
        { busType: { contains: query, mode: "insensitive" } },
        { route: { is: { origin: { contains: query, mode: "insensitive" } } } },
        { route: { is: { destination: { contains: query, mode: "insensitive" } } } },
        { operator: { is: { companyName: { contains: query, mode: "insensitive" } } } }
      ]
    } : {})
  };
  const total = await db.ticket.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const trips = await db.ticket.findMany({
    where,
    orderBy: [{ departureAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      busName: true,
      busType: true,
      departureAt: true,
      arrivalAt: true,
      fare: true,
      totalSeats: true,
      status: true,
      route: { select: { origin: true, destination: true } },
      operator: { select: { companyName: true } },
      bookings: {
        select: { status: true, seatNumbers: true, expiresAt: true }
      }
    }
  });
  const managedTrips = trips.map(({ bookings, ...ticket }) => ({
    ...ticket,
    bookingCount: bookings.length,
    soldSeats: bookings
      .filter((booking) =>
        booking.status === "CONFIRMED" ||
        (booking.status === "PENDING" && (!booking.expiresAt || booking.expiresAt > new Date()))
      )
      .reduce((count, booking) => count + booking.seatNumbers.length, 0)
  }));

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Platform inventory</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">All tickets</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/55">Review and manage trips across every operator. Trips with booking history are protected from deletion.</p>
        </div>
        <span className="badge badge-info px-3 py-4">{total.toLocaleString("en-BD")} trips</span>
      </header>

      <form method="get" className="mt-6 grid gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end">
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Search tickets</span>
          <input name="q" defaultValue={query} maxLength={80} className="input input-bordered w-full" placeholder="Route, operator, bus name, or type" />
        </label>
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Trip status</span>
          <select name="status" defaultValue={status ?? ""} className="select select-bordered w-full">
            <option value="">All statuses</option>
            {Object.values(TicketStatus).map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Apply filters</button>
      </form>

      <div className="mt-5">
        <AdminTripManager trips={managedTrips} fareCurrency={getStripeCurrency().toUpperCase()} />
        <div className="mt-4 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <AdminPagination
            basePath="/dashboard/admin/tickets"
            page={page}
            totalPages={totalPages}
            query={{ q: query || undefined, status }}
          />
        </div>
      </div>
    </div>
  );
}
