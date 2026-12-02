import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  address: z.string().trim().max(250)
});

export async function PATCH(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid profile data." }, { status: 400 });
    }
    throw error;
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a name between 2 and 80 characters and an address up to 250 characters." }, { status: 400 });
  }

  const user = await db.user.update({
    where: { id: userId },
    data: { name: parsed.data.name, address: parsed.data.address || null },
    select: { name: true, address: true }
  });

  return NextResponse.json(user);
}
