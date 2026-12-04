import type { Metadata } from "next";
import { Prisma, Role } from "@prisma/client";
import { AdminPagination } from "@/components/dashboard/admin-pagination";
import { AdminUserRoleControl } from "@/components/dashboard/admin/admin-user-role-control";
import { requireAdminUser } from "@/lib/admin-access";
import { db } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "People directory | TicketFlow",
  description: "Search passenger, seller, operator, and administrator accounts."
};

const pageSize = 20;

function isRole(value: string | undefined): value is Role {
  return value !== undefined && Object.values(Role).some((role) => role === value);
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium"
  }).format(value);
}

export default async function AdminUsersPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string; q?: string; role?: string }>;
}) {
  await requireAdminUser("/dashboard/admin/users");
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const role = isRole(params.role) ? params.role : undefined;
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where: Prisma.UserWhereInput = {
    ...(role ? { role } : {}),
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
      emailVerified: true,
      createdAt: true,
      _count: { select: { bookings: true } }
    }
  });

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Platform directory</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">People</h1>
          <p className="mt-2 text-sm text-base-content/55">Passenger, seller, operator, and administrator accounts with their contact and booking details.</p>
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
            <option value="">All account types</option>
            {Object.values(Role).map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Apply filters</button>
      </form>

      <section aria-label="People directory results" className="mt-5 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        {users.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <h2 className="font-bold">No matching accounts</h2>
            <p className="mt-1 text-sm text-base-content/55">Try a different search or account type.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead><tr><th>Account</th><th>Contact details</th><th>Role management</th><th>Bookings</th><th>Joined</th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="min-w-52">
                      <p className="font-semibold">{user.name?.trim() || "Unnamed account"}</p>
                      <p className="max-w-56 truncate text-xs text-base-content/50">{user.email ?? "No email address"}</p>
                      <p className="mt-1 text-xs text-base-content/40">{user.emailVerified ? "Email verified" : "Email not verified"}</p>
                    </td>
                    <td className="min-w-52">
                      <p>{user.phone || <span className="text-base-content/40">No phone provided</span>}</p>
                      <p className="mt-1 max-w-64 text-xs text-base-content/50">{user.address || "No address provided"}</p>
                    </td>
                    <td><AdminUserRoleControl userId={user.id} role={user.role} protectedAccount={user.role === Role.ADMIN} /></td>
                    <td>{user._count.bookings.toLocaleString("en-BD")}</td>
                    <td className="whitespace-nowrap text-sm text-base-content/60">{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          basePath="/dashboard/admin/users"
          page={page}
          totalPages={totalPages}
          query={{ q: query || undefined, role }}
        />
      </section>
    </div>
  );
}
