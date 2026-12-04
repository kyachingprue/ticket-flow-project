import type { Metadata } from "next";
import { BookingStatus, Prisma } from "@prisma/client";
import { AdminPagination } from "@/components/dashboard/admin-pagination";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";
import { money } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Platform bookings | TicketFlow",
  description: "Review all ticket bookings and passenger contact details across TicketFlow."
};

const pageSize = 20;

function isBookingStatus(value: string | undefined): value is BookingStatus {
  return value !== undefined && Object.values(BookingStatus).some((status) => status === value);
}

function bookingStatusClass(status: BookingStatus) {
  if (status === BookingStatus.CONFIRMED) return "badge-success";
  if (status === BookingStatus.PENDING) return "badge-warning";
  if (status === BookingStatus.REFUNDED) return "badge-info";
  return "badge-ghost";
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value);
}

export default async function AdminBookingsPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  await requireAdminUser("/dashboard/admin/bookings");
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const status = isBookingStatus(params.status) ? params.status : undefined;
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where: Prisma.BookingWhereInput = {
    ...(status ? { status } : {}),
    ...(query ? {
      OR: [
        { bookingCode: { contains: query, mode: "insensitive" } },
        { passengerName: { contains: query, mode: "insensitive" } },
        { passengerEmail: { contains: query, mode: "insensitive" } },
        { passengerPhone: { contains: query, mode: "insensitive" } }
      ]
    } : {})
  };
  const total = await db.booking.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const bookings = await db.booking.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      bookingCode: true,
      passengerName: true,
      passengerEmail: true,
      passengerPhone: true,
      seatNumbers: true,
      totalAmount: true,
      status: true,
      createdAt: true,
      ticket: {
        select: {
          busName: true,
          departureAt: true,
          route: { select: { origin: true, destination: true } },
          operator: { select: { companyName: true } }
        }
      },
      payment: { select: { status: true, amount: true, currency: true } }
    }
  });

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Platform operations</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Bookings</h1>
          <p className="mt-2 text-sm text-base-content/55">Search every booking, passenger contact, route, ticket status, and associated payment state.</p>
        </div>
        <span className="badge badge-info px-3 py-4">{total.toLocaleString("en-BD")} bookings</span>
      </header>

      <form method="get" className="mt-6 grid gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end">
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Search bookings</span>
          <input name="q" defaultValue={query} maxLength={80} className="input input-bordered w-full" placeholder="Reference, passenger, email, or phone" />
        </label>
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Booking status</span>
          <select name="status" defaultValue={status ?? ""} className="select select-bordered w-full">
            <option value="">All statuses</option>
            {Object.values(BookingStatus).map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Apply filters</button>
      </form>

      <section aria-label="Booking search results" className="mt-5 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        {bookings.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <h2 className="font-bold">No matching bookings</h2>
            <p className="mt-1 text-sm text-base-content/55">Try a different reference, passenger, or status.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Passenger</th><th>Trip</th><th>Booking</th><th>Seats / amount</th><th>Payment</th><th>Status</th></tr></thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="min-w-52">
                      <p className="font-semibold">{booking.passengerName}</p>
                      <p className="text-xs text-base-content/55">{booking.passengerEmail}</p>
                      <p className="text-xs text-base-content/45">{booking.passengerPhone}</p>
                    </td>
                    <td className="min-w-52">
                      <p className="font-semibold">{booking.ticket.route.origin} <span aria-hidden="true">→</span> {booking.ticket.route.destination}</p>
                      <p className="mt-1 text-xs text-base-content/55">{booking.ticket.operator.companyName} · {booking.ticket.busName}</p>
                      <p className="text-xs text-base-content/45">{formatDate(booking.ticket.departureAt)}</p>
                    </td>
                    <td className="min-w-36">
                      <p className="font-mono text-xs font-semibold">{booking.bookingCode}</p>
                      <p className="mt-1 text-xs text-base-content/45">{formatDate(booking.createdAt)}</p>
                    </td>
                    <td className="min-w-32">
                      <p>{booking.seatNumbers.join(", ") || "No seats"}</p>
                      <p className="mt-1 font-semibold">{money(booking.totalAmount)}</p>
                    </td>
                    <td>
                      {booking.payment
                        ? <><span className="badge badge-ghost">{booking.payment.status.toLowerCase()}</span><p className="mt-1 text-xs text-base-content/50">{booking.payment.currency.toUpperCase()}</p></>
                        : <span className="text-xs text-base-content/45">No payment</span>}
                    </td>
                    <td><span className={`badge ${bookingStatusClass(booking.status)}`}>{booking.status.toLowerCase()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          basePath="/dashboard/admin/bookings"
          page={page}
          totalPages={totalPages}
          query={{ q: query || undefined, status }}
        />
      </section>
    </div>
  );
}
