import type { Metadata } from "next";
import { Prisma } from "@prisma/client";
import { AdminPagination } from "@/components/dashboard/admin-pagination";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Operator directory | TicketFlow",
  description: "Review every transport operator and their published trip inventory."
};

const pageSize = 20;

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium"
  }).format(value);
}

export default async function AdminOperatorsPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  await requireAdminUser("/dashboard/admin/operators");
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where: Prisma.OperatorWhereInput = query
    ? {
      OR: [
        { companyName: { contains: query, mode: "insensitive" } },
        { slug: { contains: query, mode: "insensitive" } },
        { supportPhone: { contains: query, mode: "insensitive" } }
      ]
    }
    : {};
  const total = await db.operator.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const operators = await db.operator.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      companyName: true,
      slug: true,
      supportPhone: true,
      createdAt: true,
      _count: { select: { tickets: true } }
    }
  });
  const totalTrips = await db.ticket.count();

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Network management</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Operators</h1>
          <p className="mt-2 text-sm text-base-content/55">Company profiles, support contacts, and inventory across the operator network.</p>
        </div>
        <div className="flex gap-2">
          <span className="badge badge-info px-3 py-4">{total.toLocaleString("en-BD")} operators</span>
          <span className="badge badge-ghost px-3 py-4">{totalTrips.toLocaleString("en-BD")} trips</span>
        </div>
      </header>

      <form method="get" className="mt-6 grid gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <label className="form-control">
          <span className="label-text mb-2 text-xs font-semibold text-base-content/55">Search operators</span>
          <input name="q" defaultValue={query} maxLength={80} className="input input-bordered w-full" placeholder="Company, workspace slug, or support phone" />
        </label>
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      <section aria-label="Operator directory results" className="mt-5 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        {operators.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <h2 className="font-bold">No matching operators</h2>
            <p className="mt-1 text-sm text-base-content/55">Try a different company name or support number.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Company</th><th>Workspace</th><th>Support</th><th>Trips</th><th>Registered</th></tr></thead>
              <tbody>
                {operators.map((operator) => (
                  <tr key={operator.id}>
                    <td><p className="font-semibold">{operator.companyName}</p><p className="text-xs text-base-content/45">Operator profile</p></td>
                    <td className="font-mono text-xs text-base-content/65">{operator.slug}</td>
                    <td>{operator.supportPhone || <span className="text-sm text-base-content/40">Not provided</span>}</td>
                    <td><span className="badge badge-ghost">{operator._count.tickets.toLocaleString("en-BD")}</span></td>
                    <td className="whitespace-nowrap text-sm text-base-content/60">{formatDate(operator.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          basePath="/dashboard/admin/operators"
          page={page}
          totalPages={totalPages}
          query={{ q: query || undefined }}
        />
      </section>
    </div>
  );
}
