import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { TripSearchResults } from "@/components/trip-search-results";

export const metadata: Metadata = {
  title: "Find tickets | TicketFlow",
  description: "Browse upcoming bus tickets across TicketFlow operators and filter by route, date, and fare."
};

export default async function DashboardTicketsPage({
  searchParams
}: {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>;
}) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login?callbackUrl=/dashboard/tickets");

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
      dashboardMode
    />
  );
}
