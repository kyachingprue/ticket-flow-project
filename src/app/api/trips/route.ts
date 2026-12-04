import { NextResponse } from "next/server";
import { unstable_cache as nextCache } from "next/cache";
import { db } from "@/lib/prisma";

const getCachedTrips = nextCache(
  async (
    from: string,
    to: string,
    departureFromIso: string,
    departureBeforeIso?: string
  ) => {
    const departureAt: { gte: Date; lt?: Date } = {
      gte: new Date(departureFromIso),
      ...(departureBeforeIso ? { lt: new Date(departureBeforeIso) } : {})
    };
    const now = new Date();

    const trips = await db.ticket.findMany({
      where: {
        status: { in: ["SCHEDULED", "BOARDING"] },
        departureAt,
        ...(from ? { route: { origin: { contains: from, mode: "insensitive" } } } : {}),
        ...(to ? { route: { destination: { contains: to, mode: "insensitive" } } } : {})
      },
      include: {
        route: true,
        operator: true,
        bookings: {
          where: {
            OR: [
              { status: "CONFIRMED" },
              { status: "PENDING", OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }
            ]
          },
          select: { seatNumbers: true }
        }
      },
      orderBy: { departureAt: "asc" },
      take: 50
    });

    return trips.map(({ bookings, ...ticket }) => {
      const occupiedSeats = new Set(bookings.flatMap((booking) => booking.seatNumbers));
      const seatMap = Array.from({ length: ticket.totalSeats }, (_, index) => {
        const seatNumber = `${Math.floor(index / 4) + 1}${String.fromCharCode(65 + (index % 4))}`;
        return { number: seatNumber, available: !occupiedSeats.has(seatNumber) };
      });
      return {
        ...ticket,
        availableSeats: seatMap.filter((seat) => seat.available).length,
        seatMap
      };
    });
  },
  ["trip-search"],
  { revalidate: 60, tags: ["trips"] }
);

export const revalidate = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = (searchParams.get("from") ?? "").trim();
  const to = (searchParams.get("to") ?? "").trim();
  const date = searchParams.get("date") ?? "";

  if (from.length > 100 || to.length > 100) {
    return NextResponse.json({ error: "Origin and destination must be 100 characters or fewer." }, { status: 400 });
  }

  const now = new Date();
  now.setSeconds(0, 0);
  let departureAt: { gte: Date; lt?: Date } = { gte: now };
  if (date) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) return NextResponse.json({ error: "Date must use YYYY-MM-DD format." }, { status: 400 });
    const [, yearText, monthText, dayText] = match;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    if (utcDate.getUTCFullYear() !== year || utcDate.getUTCMonth() !== month - 1 || utcDate.getUTCDate() !== day) {
      return NextResponse.json({ error: "Enter a valid travel date." }, { status: 400 });
    }

    const dhakaOffset = 6 * 60 * 60 * 1000;
    const startOfDay = new Date(Date.UTC(year, month - 1, day) - dhakaOffset);
    const endOfDay = new Date(Date.UTC(year, month - 1, day + 1) - dhakaOffset);
    departureAt = { gte: startOfDay > now ? startOfDay : now, lt: endOfDay };
  }

  const results = await getCachedTrips(
    from,
    to,
    departureAt.gte.toISOString(),
    departureAt.lt?.toISOString()
  );

  return NextResponse.json(results, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
  });
}
