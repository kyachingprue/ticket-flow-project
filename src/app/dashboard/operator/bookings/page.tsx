import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarCheck, Ticket } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { operatorWorkspaceSlugs } from "@/lib/operator-workspace";
import { money } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Trip bookings | TicketFlow",
  description: "Review booking status and seat demand across your operator trips."
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(value);
}

function statusStyle(status: string) {
  if (status === "CONFIRMED") return "badge-success";
  if (status === "PENDING") return "badge-warning";
  if (status === "CANCELLED" || status === "REFUNDED") return "badge-error";
  return "badge-ghost";
}

export default async function OperatorBookingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/operator/bookings");
  if (user.role !== "OPERATOR") redirect("/dashboard");

  const bookings = await db.booking.findMany({
    where: { ticket: { is: { operator: { is: { slug: { in: operatorWorkspaceSlugs(user.id, "OPERATOR") } } } } } },
    include: {
      ticket: {
        include: {
          route: { select: { origin: true, destination: true } }
        }
      },
      payment: { select: { status: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Fleet operations</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Trip bookings</h1>
          <p className="mt-2 text-sm text-base-content/55">Track booking status and seat demand across trips in your operator workspace.</p>
        </div>
        <span className="badge badge-info px-3 py-4">{bookings.length} recent bookings</span>
      </header>

      {bookings.length === 0 ? (
        <section className="mt-6 rounded-2xl border border-dashed border-base-300 bg-base-100 px-5 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Ticket size={24} /></span>
          <h2 className="mt-4 text-xl font-bold">No passenger bookings yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/55">Reservations for your published routes will appear here as seats are booked.</p>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr><th>Route & departure</th><th>Seats</th><th>Booking</th><th>Payment</th><th>Fare</th></tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <p className="whitespace-nowrap font-medium">{booking.ticket.route.origin} <ArrowRight className="mx-1 inline" size={13} /> {booking.ticket.route.destination}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-base-content/50"><CalendarCheck size={12} />{formatDate(booking.ticket.departureAt)}</p>
                    </td>
                    <td className="whitespace-nowrap">{booking.seatNumbers.join(", ")}</td>
                    <td>
                      <p className="font-mono text-xs font-semibold">{booking.bookingCode}</p>
                      <span className={`badge badge-sm mt-1 ${statusStyle(booking.status)}`}>{booking.status.toLowerCase()}</span>
                    </td>
                    <td><span className="badge badge-ghost badge-sm">{booking.payment?.status.toLowerCase() ?? "not started"}</span></td>
                    <td className="whitespace-nowrap font-semibold">{money(booking.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-base-300 px-4 py-3 text-xs text-base-content/50">Showing the latest {bookings.length} bookings.</p>
        </section>
      )}
    </div>
  );
}
