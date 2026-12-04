import { Prisma } from "@prisma/client";
import { db } from "@/lib/prisma";
import { getCurrencyMinorUnitMultiplier } from "@/lib/currency";
import { getStripeCurrency } from "@/lib/stripe";

type RevenueMonthRow = { month: string; currency: string; amount: number };
type CountMonthRow = { month: string; count: number };

export async function getAdminAnalytics() {
  const now = new Date();
  const dhakaOffset = 6 * 60 * 60 * 1000;
  const start = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11, 1) - dhakaOffset);
  const end = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1) - dhakaOffset);
  const monthKeys = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + index, 1));
    return {
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-BD", { month: "short", timeZone: "UTC" }).format(date)
    };
  });

  const [revenueRows, bookingRows, userRows, bookingStatuses, userRoles, tripStatuses] = await Promise.all([
    db.$queryRaw<RevenueMonthRow[]>(Prisma.sql`
      SELECT
        to_char(date_trunc('month', "paidAt" AT TIME ZONE 'Asia/Dhaka'), 'YYYY-MM') AS month,
        upper(currency) AS currency,
        SUM(amount)::double precision AS amount
      FROM "Payment"
      WHERE status::text = 'SUCCEEDED'
        AND "paidAt" >= ${start}
        AND "paidAt" < ${end}
      GROUP BY 1, 2
      ORDER BY 1, 2
    `),
    db.$queryRaw<CountMonthRow[]>(Prisma.sql`
      SELECT
        to_char(date_trunc('month', "createdAt" AT TIME ZONE 'Asia/Dhaka'), 'YYYY-MM') AS month,
        COUNT(*)::int AS count
      FROM "Booking"
      WHERE "createdAt" >= ${start}
        AND "createdAt" < ${end}
      GROUP BY 1
      ORDER BY 1
    `),
    db.$queryRaw<CountMonthRow[]>(Prisma.sql`
      SELECT
        to_char(date_trunc('month', "createdAt" AT TIME ZONE 'Asia/Dhaka'), 'YYYY-MM') AS month,
        COUNT(*)::int AS count
      FROM "User"
      WHERE "createdAt" >= ${start}
        AND "createdAt" < ${end}
      GROUP BY 1
      ORDER BY 1
    `),
    db.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    db.ticket.groupBy({ by: ["status"], _count: { _all: true } })
  ]);

  const currencies = Array.from(new Set([
    getStripeCurrency().toUpperCase(),
    ...revenueRows.map((row) => row.currency.toUpperCase())
  ]));
  const revenueByMonthCurrency = new Map(
    revenueRows.map((row) => [`${row.month}:${row.currency.toUpperCase()}`, row.amount])
  );
  const revenueByCurrency = new Map<string, number>();
  for (const row of revenueRows) {
    const currency = row.currency.toUpperCase();
    revenueByCurrency.set(
      currency,
      (revenueByCurrency.get(currency) ?? 0) + row.amount / getCurrencyMinorUnitMultiplier(currency)
    );
  }
  const bookingsByMonth = new Map(bookingRows.map((row) => [row.month, row.count]));
  const usersByMonth = new Map(userRows.map((row) => [row.month, row.count]));

  const revenue = monthKeys.map(({ key, label }) => {
    const point: Record<string, string | number> = { month: label };
    for (const currency of currencies) {
      point[currency] = (revenueByMonthCurrency.get(`${key}:${currency}`) ?? 0) /
        getCurrencyMinorUnitMultiplier(currency);
    }
    return point;
  });

  return {
    revenue,
    currencies,
    bookings: monthKeys.map(({ key, label }) => ({ month: label, count: bookingsByMonth.get(key) ?? 0 })),
    newUsers: monthKeys.map(({ key, label }) => ({ month: label, count: usersByMonth.get(key) ?? 0 })),
    revenueByCurrency: Array.from(revenueByCurrency, ([currency, amount]) => ({ currency, amount })),
    bookingStatuses: bookingStatuses.map(({ status, _count }) => ({ name: status.toLowerCase(), value: _count._all })),
    userRoles: userRoles.map(({ role, _count }) => ({ name: role.toLowerCase(), value: _count._all })),
    tripStatuses: tripStatuses.map(({ status, _count }) => ({ name: status.toLowerCase(), value: _count._all }))
  };
}
