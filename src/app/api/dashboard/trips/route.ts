import { TicketStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { bangladeshDivisions } from "@/lib/bangladesh-divisions";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";
import {
  operatorWorkspaceSlug,
  operatorWorkspaceSlugs,
  type OperatorWorkspaceRole
} from "@/lib/operator-workspace";

const createTripSchema = z.object({
  companyName: z.string().trim().min(2).max(100),
  supportPhone: z.string().trim().max(30).optional().default(""),
  origin: z.enum(bangladeshDivisions),
  destination: z.enum(bangladeshDivisions),
  busName: z.string().trim().min(2).max(100),
  busType: z.enum(["AC", "Non-AC", "Business Class", "Sleeper"]),
  departureAt: z.string().datetime(),
  arrivalAt: z.string().datetime(),
  fare: z.number().int().min(1).max(100_000),
  totalSeats: z.number().int().min(4).max(80)
});

async function getWorkspaceUser() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "SELLER" && user.role !== "OPERATOR")) return null;
  return { userId: user.id, role: user.role as OperatorWorkspaceRole };
}

export async function GET() {
  const workspace = await getWorkspaceUser();
  if (!workspace) return NextResponse.json({ error: "Operator workspace access is required." }, { status: 403 });

  const trips = await db.ticket.findMany({
    where: { operator: { is: { slug: { in: operatorWorkspaceSlugs(workspace.userId, workspace.role) } } } },
    include: {
      route: { select: { origin: true, destination: true } },
      operator: { select: { companyName: true } },
      bookings: {
        where: { status: "CONFIRMED" },
        select: { seatNumbers: true }
      }
    },
    orderBy: { departureAt: "desc" }
  });

  return NextResponse.json(trips.map(({ bookings, ...ticket }) => ({
    ...ticket,
    soldSeats: bookings.reduce((total, booking) => total + booking.seatNumbers.length, 0)
  })));
}

export async function POST(request: Request) {
  const workspace = await getWorkspaceUser();
  if (!workspace) return NextResponse.json({ error: "Operator workspace access is required." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Enter valid trip details." }, { status: 400 });
    throw error;
  }
  const parsed = createTripSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check each field and enter valid trip details." }, { status: 400 });
  }

  const { companyName, supportPhone, origin, destination, busName, busType, departureAt, arrivalAt, fare, totalSeats } = parsed.data;
  const departure = new Date(departureAt);
  const arrival = new Date(arrivalAt);
  if (origin.toLocaleLowerCase() === destination.toLocaleLowerCase()) {
    return NextResponse.json({ error: "Origin and destination must be different." }, { status: 400 });
  }
  if (departure <= new Date() || arrival <= departure) {
    return NextResponse.json({ error: "Choose a future departure and an arrival after departure." }, { status: 400 });
  }

  const legacyOperator = await db.operator.findUnique({
    where: { slug: `${workspace.role.toLowerCase()}-${workspace.userId}` },
    select: { id: true }
  });
  const operator = legacyOperator ?? await db.operator.upsert({
    where: { slug: operatorWorkspaceSlug(workspace.userId, workspace.role) },
    update: {},
    create: {
      slug: operatorWorkspaceSlug(workspace.userId, workspace.role),
      companyName,
      supportPhone: supportPhone || null
    },
    select: { id: true }
  });

  const route = await db.route.findFirst({
    where: {
      origin: { equals: origin, mode: "insensitive" },
      destination: { equals: destination, mode: "insensitive" }
    },
    select: { id: true }
  });
  const savedRoute = route ?? await db.route.create({
    data: { origin, destination },
    select: { id: true }
  });
  const trip = await db.ticket.create({
    data: {
      operatorId: operator.id,
      routeId: savedRoute.id,
      busName,
      busType,
      departureAt: departure,
      arrivalAt: arrival,
      fare,
      totalSeats,
      status: TicketStatus.SCHEDULED
    },
    select: { id: true }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/operator/trips");
  revalidatePath("/dashboard/seller/tickets");
  revalidatePath("/dashboard/reports");
  revalidateTag("trips", { expire: 0 });
  return NextResponse.json({ id: trip.id }, { status: 201 });
}
