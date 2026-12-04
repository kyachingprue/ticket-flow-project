import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";

export async function requireAdminUser(callbackUrl: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}
