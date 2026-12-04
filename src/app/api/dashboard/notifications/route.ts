import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { operatorWorkspaceSlugs, type OperatorWorkspaceRole } from "@/lib/operator-workspace";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to view your notifications." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const workspaceRole = user.role === "SELLER" || user.role === "OPERATOR"
      ? user.role as OperatorWorkspaceRole
      : null;
    const bookings = await db.booking.findMany({
      where: workspaceRole
        ? { ticket: { is: { operator: { is: { slug: { in: operatorWorkspaceSlugs(user.id, workspaceRole) } } } } } }
        : user.role === "ADMIN" ? {} : { userId: user.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 10,
      select: {
        id: true,
        bookingCode: true,
        status: true,
        createdAt: true,
        ticket: {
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
