import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarDays, Search, Ticket } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { money } from "@/lib/utils";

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

export default async function BookingsPage({
  searchParams
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/bookings");
  const userId = user.id;
  if (user.role === "SELLER" || user.role === "OPERATOR") redirect("/dashboard");

  const bookings = await db.booking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      ticket: {
        include: {
          route: true,
          operator: true
        }
      }
    }
  });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Your travel history</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">My bookings</h1>
          <p className="mt-2 text-sm text-base-content/55">Review ticket status, seats and journey details.</p>
        </div>
        <span className="badge badge-info px-3 py-4">{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</span>
      </div>

      {params.payment === "success" && (
        <div role="status" className="alert alert-success mt-6">
          <span>Your Stripe payment was confirmed and your ticket is booked.</span>
        </div>
      )}

      {bookings.length === 0 ? (
        <section className="mt-7 rounded-2xl border border-dashed border-base-300 bg-base-100 px-5 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Ticket size={24} /></span>
          <h2 className="mt-4 text-xl font-bold">Your bookings will appear here</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/55">Find a journey and your ticket details will be saved to this page.</p>
          <Link href="/search" className="btn btn-primary mt-5 gap-2"><Search size={16} /> Find a bus</Link>
        </section>
      ) : (
        <div className="mt-7 space-y-4">
          {bookings.map((booking) => (
            <article key={booking.id} className="min-w-0 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 p-4 sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Ticket size={20} /></span>
                  <div className="min-w-0">
                    <p className="break-all text-sm font-bold">{booking.bookingCode}</p>
                    <p className="mt-1 text-xs text-base-content/50">Booked {formatDate(booking.createdAt)}</p>
                  </div>
                </div>
                <span className={`badge ${statusStyle(booking.status)}`}>{booking.status.toLowerCase()}</span>
              </div>
              <div className="grid gap-5 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-base-content/55">{booking.ticket.operator.companyName} · {booking.ticket.busName} · {booking.ticket.busType}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg font-black">
                    <span>{booking.ticket.route.origin}</span>
                    <ArrowRight size={16} className="text-primary" />
                    <span>{booking.ticket.route.destination}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-base-content/60">
                    <span className="flex items-center gap-1.5"><CalendarDays size={15} />{formatDate(booking.ticket.departureAt)}</span>
                    <span>{booking.seatNumbers.length} {booking.seatNumbers.length === 1 ? "seat" : "seats"}: {booking.seatNumbers.join(", ")}</span>
                  </div>
                </div>
                <div className="border-t border-base-300 pt-3 sm:border-0 sm:pt-0 sm:text-right">
                  <p className="text-xs text-base-content/50">{booking.status === "CONFIRMED" ? "Total paid" : "Total due"}</p>
                  <p className="text-xl font-black text-primary">{money(booking.totalAmount)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
