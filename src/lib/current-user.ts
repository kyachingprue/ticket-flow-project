import { auth } from "@/auth";
import { db } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return null;

  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      address: true,
      role: true
    }
  });
}
