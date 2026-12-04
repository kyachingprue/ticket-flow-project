import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/prisma";

const roleSchema = z.object({
  role: z.enum([Role.PASSENGER, Role.SELLER, Role.OPERATOR])
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin) return NextResponse.json({ error: "Sign in to manage user roles." }, { status: 401 });
  if (admin.role !== Role.ADMIN) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

  const { userId } = await context.params;
  if (!userId || userId.length > 64) return NextResponse.json({ error: "Invalid account." }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Enter a valid account role." }, { status: 400 });
    throw error;
  }
  const parsed = roleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Only passenger, seller, or operator roles can be assigned here." }, { status: 400 });
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true }
  });
  if (!target) return NextResponse.json({ error: "Account not found." }, { status: 404 });
  if (target.role === Role.ADMIN) {
    return NextResponse.json({ error: "Administrator accounts are protected from role changes." }, { status: 403 });
  }

  const updated = await db.user.update({
    where: { id: target.id },
    data: { role: parsed.data.role },
    select: { id: true, role: true }
  });

  return NextResponse.json({ id: updated.id, role: updated.role });
}
