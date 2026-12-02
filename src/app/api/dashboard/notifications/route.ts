import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json(
      { error: "Sign in to view your notifications." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const bookings = await db.booking.findMany({
      where: { userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 10,
      select: {
        id: true,
        bookingCode: true,
        status: true,
        createdAt: true,
        trip: {
          select: {
            route: { select: { origin: true, destination: true } }
          }
        }
      }
    });

    return NextResponse.json(bookings, {
      headers: { "Cache-Control": "private, no-store" }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2024") {
      console.error("Could not load dashboard notifications because the database connection pool is full.", error);
      return NextResponse.json(
        { error: "Notifications are temporarily unavailable. Please try again shortly." },
        { status: 503, headers: { "Cache-Control": "private, no-store", "Retry-After": "3" } }
      );
    }
    throw error;
  }
}
