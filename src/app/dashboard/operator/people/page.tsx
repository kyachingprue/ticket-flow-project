import type { Metadata } from "next";
import { Prisma, Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import { operatorWorkspaceSlugs } from "@/lib/operator-workspace";
import { formatCurrencyMinorAmount } from "@/lib/currency";

export const metadata: Metadata = {
  title: "Passenger & seller directory | TicketFlow",
  description: "Review passenger and seller account activity with read-only operator access."
};

const pageSize = 20;

function isDirectoryRole(value: string | undefined): value is "PASSENGER" | "SELLER" {
  return value === Role.PASSENGER || value === Role.SELLER;
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium"
  }).format(value);
}

export default async function OperatorPeoplePage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; q?: string; role?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/operator/people");
  if (user.role !== "OPERATOR") redirect("/dashboard");

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const role = isDirectoryRole(params.role) ? params.role : undefined;
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where: Prisma.UserWhereInput = {
    role: role ? role : { in: [Role.PASSENGER, Role.SELLER] },
    ...(query ? {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
        { phone: { contains: query, mode: "insensitive" } },
        { address: { contains: query, mode: "insensitive" } }
      ]
    } : {})
  };

  const total = await db.user.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const users = await db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
        bookings: {
          select: {
            totalAmount: true,
            status: true,
            payment: {
              select: { amount: true, currency: true, status: true }
            }
          }
        }
      }
    });
  const people = await Promise.all(users.map(async (person) => {
    if (person.role === Role.SELLER) {
      const [ticketCount, successfulPayments] = await Promise.all([
        db.ticket.count({
          where: {
            operator: {
              is: { slug: { in: operatorWorkspaceSlugs(person.id, "SELLER") } }
            }
          }
        }),
        db.payment.findMany({
          where: {
            status: "SUCCEEDED",
            booking: {
              is: {
                ticket: {
                  is: { operator: { is: { slug: { in: operatorWorkspaceSlugs(person.id, "SELLER") } } } }
                }
              }
            }
          },
          select: { amount: true, currency: true }
        })
      ]);
      const revenueByCurrency = new Map<string, number>();
      for (const payment of successfulPayments) {
        const currency = payment.currency.toUpperCase();
        revenueByCurrency.set(currency, (revenueByCurrency.get(currency) ?? 0) + payment.amount);
      }
      const revenue = Array.from(revenueByCurrency, ([currency, amount]) =>
        formatCurrencyMinorAmount(amount, currency)
      );
      return { ...person, ticketCount, bookingCount: person.bookings.length, paymentSummary: revenue.join(" · ") || "0 BDT" };
    }

    const paymentTotals = new Map<string, number>();
    let paymentCount = 0;
    for (const booking of person.bookings) {
      if (!booking.payment) continue;
      paymentCount += 1;
      const currency = booking.payment.currency.toUpperCase();
      if (booking.payment.status === "SUCCEEDED") {
        paymentTotals.set(currency, (paymentTotals.get(currency) ?? 0) + booking.payment.amount);
      }
    }
    const paid = Array.from(paymentTotals, ([currency, amount]) =>
      formatCurrencyMinorAmount(amount, currency)
    );
    return {
      ...person,
      ticketCount: null,
      bookingCount: person.bookings.length,
      paymentSummary: paymentCount === 0 ? "No payment record" : `${paid.join(" · ") || "No successful payment"} · ${paymentCount} record${paymentCount === 1 ? "" : "s"}`
    };
  }));

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Platform directory</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Passengers & sellers</h1>
          <p className="mt-2 text-sm text-base-content/55">
            Read-only account activity for operator reporting.
          </p>
        </div>
        <span className="badge badge-info px-3 py-4">{total.toLocaleString("en-BD")} accounts</span>
      </header>

      <form method="get" className="mt-6 grid gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end">
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Search accounts</span>
          <input name="q" defaultValue={query} maxLength={80} className="input input-bordered w-full" placeholder="Name, email, phone, or address" />
        </label>
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Account type</span>
          <select name="role" defaultValue={role ?? ""} className="select select-bordered w-full">
            <option value="">Passengers & sellers</option>
            <option value="PASSENGER">Passenger</option>
            <option value="SELLER">Seller</option>
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Apply filters</button>
      </form>

      <section aria-label="Passenger and seller directory" className="mt-5 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        {people.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <h2 className="font-bold">No matching accounts</h2>
            <p className="mt-1 text-sm text-base-content/55">Try a different search or account type.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Contact details</th>
                  <th>Account type</th>
                  <th>Activity</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {people.map((person) => (
                  <tr key={person.id}>
                    <td className="min-w-52">
                      <p className="font-semibold">{person.name?.trim() || "Unnamed account"}</p>
                      <p className="max-w-56 truncate text-xs text-base-content/50">{person.email ?? "No email address"}</p>
                    </td>
                    <td className="min-w-52">
                      <p>{person.phone || <span className="text-base-content/40">No phone provided</span>}</p>
                      <p className="mt-1 max-w-64 text-xs text-base-content/50">{person.address || "No address provided"}</p>
                    </td>
                    <td>
                      <span className={`badge ${person.role === Role.SELLER ? "badge-secondary" : "badge-primary"} badge-outline`}>
                        {person.role.toLowerCase()}
                      </span>
                    </td>
                    <td className="min-w-60">
                      {person.role === Role.SELLER ? (
                        <>
                          <p className="font-semibold">{person.ticketCount} ticket{person.ticketCount === 1 ? "" : "s"} created</p>
                          <p className="mt-1 text-xs text-base-content/50">Successful sales: {person.paymentSummary}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold">{person.bookingCount} booking{person.bookingCount === 1 ? "" : "s"}</p>
                          <p className="mt-1 text-xs text-base-content/50">{person.paymentSummary}</p>
                        </>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-sm text-base-content/60">{formatDate(person.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 px-4 py-3">
            <p className="text-xs text-base-content/50">Showing {start}-{end} of {total}</p>
            <div className="join">
              {page > 1 && (
                <a className="btn btn-sm join-item" href={`/dashboard/operator/people?page=${page - 1}${role ? `&role=${role}` : ""}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>Previous</a>
              )}
              {page < totalPages && (
                <a className="btn btn-sm join-item" href={`/dashboard/operator/people?page=${page + 1}${role ? `&role=${role}` : ""}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>Next</a>
              )}
            </div>
          </div>
        )}
      </section>

      <p className="mt-3 text-xs text-base-content/45">
        This directory is read-only. Only administrators can delete accounts or change account roles.
      </p>
    </div>
  );
}
