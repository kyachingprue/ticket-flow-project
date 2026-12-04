import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TripSearchResults } from "@/components/trip-search-results";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Find tickets | TicketFlow",
  description: "Browse upcoming bus tickets across TicketFlow operators and filter by route, date, and fare."
};

export default async function DashboardTicketsPage({
  searchParams
}: {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/tickets");
  if (user.role === "OPERATOR") redirect("/dashboard");

  const params = await searchParams;
  const initialFrom = params.from ?? "";
  const initialTo = params.to ?? "";
  const date = params.date ?? "";

  return (
    <TripSearchResults
      key={JSON.stringify([initialFrom, initialTo, date])}
      initialFrom={initialFrom}
      initialTo={initialTo}
      date={date}
      canPurchase={user.role !== "SELLER"}
      dashboardMode
    />
  );
}
