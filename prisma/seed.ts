import { PrismaClient } from "@prisma/client";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const db = new PrismaClient();

type DemoData = {
  operators: Array<{ slug: string; companyName: string }>;
  trips: Array<{
    operatorSlug: string;
    origin: string;
    destination: string;
    distanceKm: number;
    busName: string;
    busType: string;
    departureDayOffset: number;
    departureTime: string;
    durationMinutes: number;
    fare: number;
    totalSeats: number;
  }>;
};

async function main() {
  const json = await readFile(join(process.cwd(), "prisma", "data", "demo-bus-trips.json"), "utf8");
  const demoData = JSON.parse(json) as DemoData;
  const operators = new Map<string, string>();

  for (const operator of demoData.operators) {
    const saved = await db.operator.upsert({
      where: { slug: operator.slug },
      update: { companyName: operator.companyName },
      create: operator
    });
    operators.set(saved.slug, saved.id);
  }

  const bangladeshOffsetMs = 6 * 60 * 60 * 1000;
  const bangladeshNow = new Date(Date.now() + bangladeshOffsetMs);
  const firstDepartureDay = Date.UTC(
    bangladeshNow.getUTCFullYear(),
    bangladeshNow.getUTCMonth(),
    bangladeshNow.getUTCDate()
  ) - bangladeshOffsetMs;
  let inserted = 0;
  let updated = 0;
  let preserved = 0;

  for (const sample of demoData.trips) {
    const operatorId = operators.get(sample.operatorSlug);
    if (!operatorId) throw new Error(`Unknown demo operator: ${sample.operatorSlug}`);

    let route = await db.route.findFirst({
      where: { origin: sample.origin, destination: sample.destination }
    });
    if (!route) {
      route = await db.route.create({
        data: {
          origin: sample.origin,
          destination: sample.destination,
          distanceKm: sample.distanceKm
        }
      });
    } else if (route.distanceKm !== sample.distanceKm) {
      route = await db.route.update({
        where: { id: route.id },
        data: { distanceKm: sample.distanceKm }
      });
    }

    const [hour, minute] = sample.departureTime.split(":").map(Number);
    const departureAt = new Date(
      firstDepartureDay +
      sample.departureDayOffset * 24 * 60 * 60 * 1000 +
      (hour * 60 + minute) * 60 * 1000
    );
    const data = {
      operatorId,
      routeId: route.id,
      busName: sample.busName,
      busType: sample.busType,
      departureAt,
      arrivalAt: new Date(departureAt.getTime() + sample.durationMinutes * 60 * 1000),
      fare: sample.fare,
      totalSeats: sample.totalSeats,
      status: "SCHEDULED" as const
    };
    const existing = await db.ticket.findFirst({
      where: { operatorId, routeId: route.id, busName: sample.busName }
    });

    if (existing) {
      const bookingCount = await db.booking.count({ where: { ticketId: existing.id } });
      if (bookingCount > 0) {
        preserved++;
        continue;
      }
      await db.ticket.update({ where: { id: existing.id }, data });
      updated++;
    } else {
      await db.ticket.create({ data });
      inserted++;
    }
  }

  console.log(`Seeded ${demoData.trips.length} fictional demo trips (${inserted} created, ${updated} updated, ${preserved} with bookings preserved).`);
}

main()
  .catch((error) => {
    console.error("Demo trip seeding failed.", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
