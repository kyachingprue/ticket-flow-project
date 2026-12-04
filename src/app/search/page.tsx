import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { TripSearchResults } from "@/components/trip-search-results";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Find tickets | TicketFlow",
  description: "Search bus journeys by route and date, and compare available operators and fares."
};

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ from?: string; to?: string; date?: string }>;
}) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const role = user?.role;
  const initialFrom = params.from ?? "Dhaka";
  const initialTo = params.to ?? "Chattogram";
  const date = params.date ?? "";

  return (
    <>
      <Navbar />
      <TripSearchResults
        key={JSON.stringify([initialFrom, initialTo, date])}
        initialFrom={initialFrom}
        initialTo={initialTo}
        date={date}
        canPurchase={role !== "SELLER" && role !== "OPERATOR"}
      />
    </>
  );
}
