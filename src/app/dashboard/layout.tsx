import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return children;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, image: true, address: true, role: true }
  });
  if (!user) redirect("/login");

  const recentBookings = await db.booking.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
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

  return <DashboardShell user={user} recentBookings={recentBookings}>{children}</DashboardShell>;
}
