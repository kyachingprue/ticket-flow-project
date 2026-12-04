import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TripSearchResults } from "@/components/trip-search-results";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Find tickets | TicketFlow",
  description: "Browse available bus routes and compare operator schedules without purchasing tickets."
};

export default async function OperatorTicketsPage({
  searchParams
}: {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login?callbackUrl=/dashboard/operator/tickets");
  if (user.role !== "OPERATOR") redirect("/dashboard");

  return (
    <TripSearchResults
      key={JSON.stringify([params.from ?? "", params.to ?? "", params.date ?? ""])}
      initialFrom={params.from ?? ""}
      initialTo={params.to ?? ""}
      date={params.date ?? ""}
      canPurchase={false}
      dashboardMode
      searchAction="/dashboard/operator/tickets"
    />
  );
}
