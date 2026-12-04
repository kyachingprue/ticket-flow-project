"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { bangladeshDivisions } from "@/lib/bangladesh-divisions";
import {
  ArrowDownUp,
  ArrowRight,
  BusFront,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
  XCircle
} from "lucide-react";

type TripResult = {
  id: string;
  busName: string;
  busType: string;
  departureAt: string;
  arrivalAt: string;
  fare: number;
  totalSeats: number;
  availableSeats: number;
  status: "SCHEDULED" | "BOARDING";
  seatMap: Array<{ number: string; available: boolean }>;
  operator: {
    companyName: string;
    supportPhone: string | null;
  };
  route: {
    origin: string;
    destination: string;
    distanceKm: number | null;
  };
};

type TripFilters = {
  search: string;
  operator: string;
  busType: string;
  status: "all" | "SCHEDULED" | "BOARDING";
  departurePeriod: "all" | "morning" | "afternoon" | "evening" | "night";
  minFare: number;
  maxFare: number | null;
  availableOnly: boolean;
  sort: "departure" | "price-low" | "price-high" | "duration";
};

const defaultFilters: TripFilters = {
  search: "",
  operator: "all",
  busType: "all",
  status: "all",
  departurePeriod: "all",
  minFare: 0,
  maxFare: null,
  availableOnly: true,
  sort: "departure"
};

const cities = [...bangladeshDivisions, "Cox's Bazar"];

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function formatDuration(departure: string, arrival: string) {
  const minutes = Math.max(0, Math.round((new Date(arrival).getTime() - new Date(departure).getTime()) / 60_000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

function formatFare(amount: number) {
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(amount);
}

function getDhakaHour(value: string) {
  return Number(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    hourCycle: "h23"
  }).format(new Date(value)));
}

function matchesDeparturePeriod(value: string, period: TripFilters["departurePeriod"]) {
  if (period === "all") return true;
  const hour = getDhakaHour(value);
  if (period === "morning") return hour >= 5 && hour < 12;
  if (period === "afternoon") return hour >= 12 && hour < 17;
  if (period === "evening") return hour >= 17 && hour < 21;
  return hour >= 21 || hour < 5;
}

function TripCard({ trip, canPurchase }: { trip: TripResult; canPurchase: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status: sessionStatus } = useSession();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  function toggleSeat(seatNumber: string) {
    setSelectedSeats((current) => {
      if (current.includes(seatNumber)) return current.filter((seat) => seat !== seatNumber);
      if (current.length >= 6) {
        toast.error("You can book up to 6 seats at a time.");
        return current;
      }
      return [...current, seatNumber];
    });
  }

  async function beginCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPurchase) {
      toast.error("Seller accounts can browse tickets but cannot purchase them.");
      return;
    }
    if (sessionStatus !== "authenticated" || !session?.user) {
      router.push("/login?callbackUrl=%2Fsearch");
      return;
    }
    if (selectedSeats.length === 0) {
      toast.error("Choose at least one available seat.");
      return;
    }

    setCheckingOut(true);
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: trip.id,
          seatNumbers: selectedSeats,
          passengerName,
          passengerEmail,
          passengerPhone
        })
      });
      if (response.status === 401) {
        router.push("/login?callbackUrl=%2Fsearch");
        return;
      }
      const responseText = await response.text();
      let payload: Record<string, unknown> = {};
      if (responseText.trim()) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(responseText);
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
          throw new Error(`Checkout request failed (HTTP ${response.status}). Please try again.`);
        }
        if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
          payload = parsed as Record<string, unknown>;
        }
      }
      if (!response.ok) {
        const errorMessage = typeof payload.error === "string" ? payload.error : `Could not start checkout (HTTP ${response.status}).`;
        if (response.status === 409) {
          setSelectedSeats([]);
          void queryClient.invalidateQueries({ queryKey: ["trips"] });
        }
        throw new Error(errorMessage);
      }
      if (typeof payload.checkoutUrl !== "string") {
        throw new Error("Checkout returned no payment URL. Please try again.");
      }
      window.location.assign(payload.checkoutUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start checkout.");
    } finally {
      setCheckingOut(false);
    }
  }

  const bookingDialog = bookingOpen ? (
    <div className="fixed inset-0 z-90 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`booking-title-${trip.id}`}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-base-300 bg-base-100 p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Secure checkout</p>
            <h2 id={`booking-title-${trip.id}`} className="mt-1 text-2xl font-black">Choose your seats</h2>
            <p className="mt-1 text-sm text-base-content/55">{trip.route.origin} to {trip.route.destination} · {trip.operator.companyName}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-circle btn-sm" aria-label="Close booking dialog" onClick={() => setBookingOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={beginCheckout}>
          <div className="mt-5 rounded-2xl bg-base-200/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">Select seats <span className="font-normal text-base-content/50">(up to 6)</span></p>
              <p className="text-xs text-base-content/55">{trip.availableSeats} available</p>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {trip.seatMap.map((seat) => {
                const selected = selectedSeats.includes(seat.number);
                return (
                  <button
                    key={seat.number}
                    type="button"
                    disabled={!seat.available}
                    aria-label={`Seat ${seat.number}${seat.available ? "" : ", unavailable"}`}
                    aria-pressed={selected}
                    onClick={() => toggleSeat(seat.number)}
                    className={`btn btn-sm ${selected ? "btn-primary" : seat.available ? "btn-info" : "btn-disabled opacity-45"}`}
                  >
                    {seat.number}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-base-content/55">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-base-content/30" /> Available</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-primary" /> Selected</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-base-content/20" /> Unavailable</span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="form-control gap-2">
              <span className="label-text font-semibold">Passenger name</span>
              <input className="input input-bordered w-full" autoComplete="name" minLength={2} maxLength={80} required value={passengerName} onChange={(event) => setPassengerName(event.target.value)} />
            </label>
            <label className="form-control gap-2">
              <span className="label-text font-semibold">Email for ticket updates</span>
              <input className="input input-bordered w-full" autoComplete="email" type="email" required value={passengerEmail} onChange={(event) => setPassengerEmail(event.target.value)} />
            </label>
            <label className="form-control gap-2 sm:col-span-2">
              <span className="label-text font-semibold">Phone number</span>
              <input className="input input-bordered w-full" autoComplete="tel" type="tel" minLength={7} maxLength={30} required placeholder="+8801XXXXXXXXX" value={passengerPhone} onChange={(event) => setPassengerPhone(event.target.value)} />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-300 p-4">
            <div className="flex items-center gap-2 text-sm text-base-content/65">
              <ShieldCheck size={17} className="text-success" /> Card details are entered securely on Stripe
            </div>
            <p className="text-lg font-black text-primary">৳{formatFare(trip.fare * selectedSeats.length)}</p>
          </div>

          <button type="submit" className="btn btn-primary mt-5 w-full gap-2" disabled={checkingOut || selectedSeats.length === 0}>
            {checkingOut ? <span className="loading loading-spinner loading-sm" /> : <CreditCard size={17} />}
            {checkingOut ? "Opening secure checkout…" : `Continue to payment · ${selectedSeats.length} ${selectedSeats.length === 1 ? "seat" : "seats"}`}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-base-content/45">Your seats are held temporarily while you complete checkout. Tickets are confirmed only after Stripe verifies payment.</p>
        </form>
      </section>
    </div>
  ) : null;

  return (
    <article className="group min-w-0 w-full overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
      <div className="p-4 sm:p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="rounded-2xl bg-primary/10 p-3 text-primary"><BusFront size={22} /></span>
            <div className="min-w-0">
              <p className="truncate font-bold">{trip.operator.companyName}</p>
              <p className="mt-1 truncate text-sm text-base-content/55">{trip.busName} · {trip.busType}</p>
            </div>
          </div>
          <span className={`badge ${trip.status === "BOARDING" ? "badge-warning" : "badge-accent"} gap-1`}>
            {trip.status === "BOARDING" ? "Boarding" : "Scheduled"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:mt-6 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] sm:gap-5">
          <div>
            <p className="text-xl font-black sm:text-2xl">{formatTime(trip.departureAt)}</p>
            <p className="mt-1 truncate text-sm text-base-content/60">{trip.route.origin}</p>
          </div>
          <div className="flex min-w-16 flex-col items-center text-base-content/45">
            <span className="text-xs">{formatDuration(trip.departureAt, trip.arrivalAt)}</span>
            <span className="my-1 flex w-full items-center">
              <span className="h-px flex-1 bg-base-300" />
              <ArrowRight size={14} className="mx-1 text-primary" />
            </span>
            <span className="text-[11px]">Direct</span>
          </div>
          <div>
            <p className="text-xl font-black sm:text-2xl">{formatTime(trip.arrivalAt)}</p>
            <p className="mt-1 truncate text-sm text-base-content/60">{trip.route.destination}</p>
          </div>
          <div className="col-span-3 flex items-end justify-between border-t border-base-300 pt-3 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
            <p className="text-xs text-base-content/50">Per seat</p>
            <p className="whitespace-nowrap text-xl font-black text-primary">৳{formatFare(trip.fare)}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-base-content/60">
            <span className="flex items-center gap-1.5">
              {trip.availableSeats > 0 ? <Users size={15} /> : <XCircle size={15} />}
              {trip.availableSeats > 0 ? `${trip.availableSeats} seats available` : "Sold out"}
            </span>
            {trip.route.distanceKm && <span>{trip.route.distanceKm} km</span>}
            <span className="flex items-center gap-1.5"><CalendarDays size={15} />{formatDate(trip.departureAt)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              className="btn btn-ghost btn-sm gap-2 text-primary"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen(!detailsOpen)}
            >
              {detailsOpen ? "Hide details" : "Trip details"}
              <ArrowRight size={15} className={detailsOpen ? "rotate-90 transition-transform" : "transition-transform"} />
            </button>
            {canPurchase ? (
              <button
                type="button"
                className="btn btn-info btn-sm gap-2"
                disabled={trip.availableSeats === 0 || trip.status !== "SCHEDULED"}
                onClick={() => {
                  setPassengerName(session?.user?.name ?? "");
                  setPassengerEmail(session?.user?.email ?? "");
                  setBookingOpen(true);
                }}
              >
                <CreditCard size={15} /> Book ticket
              </button>
            ) : (
              <span className="badge badge-ghost px-3 py-3">Browse only</span>
            )}
          </div>
        </div>
      </div>

      {detailsOpen && (
        <div className="border-t border-base-300 bg-base-200/60 px-4 py-4 sm:px-6">
          <div className="grid gap-4 text-sm sm:grid-cols-3">
            <p><span className="block text-xs text-base-content/50">Departure</span><span className="mt-1 flex items-center gap-2 font-semibold"><Clock3 size={15} />{formatDate(trip.departureAt)} at {formatTime(trip.departureAt)}</span></p>
            <p><span className="block text-xs text-base-content/50">Arrival</span><span className="mt-1 flex items-center gap-2 font-semibold"><MapPin size={15} />{formatDate(trip.arrivalAt)} at {formatTime(trip.arrivalAt)}</span></p>
            <p><span className="block text-xs text-base-content/50">Operator</span><span className="mt-1 block font-semibold">{trip.operator.companyName}</span></p>
          </div>
          <div className="mt-4 border-t border-base-300 pt-4 text-sm">
            {trip.operator.supportPhone ? (
              <a className="btn btn-info btn-sm gap-2" href={`tel:${trip.operator.supportPhone}`}>
                <Phone size={15} /> Contact operator
              </a>
            ) : (
              <p className="text-base-content/55">Operator contact information is not available for this trip.</p>
            )}
          </div>
        </div>
      )}
      {bookingDialog && typeof document !== "undefined" ? createPortal(bookingDialog, document.body) : null}
    </article>
  );
}

export function TripSearchResults({
  initialFrom,
  initialTo,
  date,
  dashboardMode = false,
  canPurchase = true,
  searchAction
}: {
  initialFrom: string;
  initialTo: string;
  date: string;
  dashboardMode?: boolean;
  canPurchase?: boolean;
  searchAction?: string;
}) {
  const [from, setFrom] = useState(initialFrom || (dashboardMode ? "" : "Dhaka"));
  const [to, setTo] = useState(initialTo || (dashboardMode ? "" : "Chattogram"));
  const [travelDate, setTravelDate] = useState(date);
  const [filters, setFilters] = useState<TripFilters>(defaultFilters);

  const query = useQuery({
    queryKey: ["trips", dashboardMode, initialFrom, initialTo, date],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (initialFrom) params.set("from", initialFrom);
      if (initialTo) params.set("to", initialTo);
      if (date) params.set("date", date);
      const response = await fetch(`/api/trips?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load journeys.");
      return result as TripResult[];
    }
  });

  const trips = query.data ?? [];
  const operators = useMemo(() => [...new Set(trips.map((trip) => trip.operator.companyName))].sort(), [trips]);
  const busTypes = useMemo(() => [...new Set(trips.map((trip) => trip.busType))].sort(), [trips]);
  const fareCeiling = trips.length ? Math.max(...trips.map((trip) => trip.fare)) : 10_000;
  const maxFare = Math.min(filters.maxFare ?? fareCeiling, fareCeiling);
  const minFare = Math.min(filters.minFare, maxFare);

  const filteredTrips = useMemo(() => {
    const results = trips.filter((trip) =>
      (!filters.search.trim() || [
        trip.operator.companyName,
        trip.busName,
        trip.busType,
        trip.route.origin,
        trip.route.destination
      ].some((value) => value.toLowerCase().includes(filters.search.trim().toLowerCase()))) &&
      (filters.operator === "all" || trip.operator.companyName === filters.operator) &&
      (filters.busType === "all" || trip.busType === filters.busType) &&
      (filters.status === "all" || trip.status === filters.status) &&
      matchesDeparturePeriod(trip.departureAt, filters.departurePeriod) &&
      trip.fare >= minFare &&
      trip.fare <= maxFare &&
      (!filters.availableOnly || trip.availableSeats > 0)
    );

    return results.sort((first, second) => {
      if (filters.sort === "price-low") return first.fare - second.fare;
      if (filters.sort === "price-high") return second.fare - first.fare;
      if (filters.sort === "duration") {
        return (new Date(first.arrivalAt).getTime() - new Date(first.departureAt).getTime()) -
          (new Date(second.arrivalAt).getTime() - new Date(second.departureAt).getTime());
      }
      return new Date(first.departureAt).getTime() - new Date(second.departureAt).getTime();
    });
  }, [filters, maxFare, minFare, trips]);

  function setFilter<K extends keyof TripFilters>(key: K, value: TripFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  const ResultsContainer = dashboardMode ? "div" : "main";
  const searchFormAction = searchAction ?? (dashboardMode ? "/dashboard/tickets" : "/search");

  return (
    <>
      <section className="w-full border-b rounded-lg border-base-300 bg-linear-to-br from-primary/10 via-base-200 to-secondary/10">
        <div className="w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 xl:px-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[.16em] text-primary">
            <BusFront size={14} /> {dashboardMode ? "Ticket marketplace" : "Find your journey"}
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">{dashboardMode ? canPurchase ? "Find tickets for your next trip." : "Browse available bus tickets." : "Find the right bus for you."}</h1>
          {dashboardMode && <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/60">{canPurchase ? "Browse upcoming trips from every operator, then narrow the list by route, date, fare, and availability." : "Operator and seller accounts can compare routes and availability, but ticket purchases are disabled."}</p>}
          <form action={searchFormAction} method="get" className="mt-7 w-full rounded-3xl border border-base-300/80 bg-base-100/95 p-4 shadow-xl shadow-primary/5 sm:p-5 lg:p-6">
            <datalist id="bangladesh-cities">{cities.map((city) => <option key={city} value={city} />)}</datalist>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <label className="form-control gap-2">
                <span className="label-text font-semibold">From</span>
                <span className="input input-bordered outline-none flex items-center gap-2">
                  <MapPin size={17} className="shrink-0 text-primary" />
                  <input name="from" list="bangladesh-cities" className="w-full bg-transparent outline-none" value={from} onChange={(event) => setFrom(event.target.value)} required={!dashboardMode} />
                </span>
              </label>
              <button
                type="button"
                aria-label="Swap origin and destination"
                className="btn btn-ghost btn-square hidden lg:inline-flex"
                onClick={() => {
                  setFrom(to);
                  setTo(from);
                }}
              >
                <ArrowDownUp size={18} />
              </button>
              <label className="form-control gap-2">
                <span className="label-text font-semibold">To</span>
                <span className="input input-bordered outline-none flex items-center gap-2">
                  <MapPin size={17} className="shrink-0 text-secondary" />
                  <input name="to" list="bangladesh-cities" className="w-full bg-transparent outline-none" value={to} onChange={(event) => setTo(event.target.value)} required={!dashboardMode} />
                </span>
              </label>
              <label className="form-control gap-2">
                <span className="label-text font-semibold">Travel date</span>
                <span className="input input-bordered outline-none flex items-center gap-2">
                  <CalendarDays size={17} className="shrink-0 text-primary" />
                  <input name="date" type="date" className="w-full bg-transparent outline-none" value={travelDate} onChange={(event) => setTravelDate(event.target.value)} />
                </span>
              </label>
              <button className="btn btn-primary gap-2 md:min-w-36" type="submit">
                <Search size={17} /> Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {!canPurchase && (
        <p role="status" className="mx-4 mt-4 rounded-2xl border border-info/25 bg-info/10 px-4 py-3 text-sm text-base-content/70 sm:mx-6 lg:mx-10 xl:mx-14">
          Seller browsing mode: you can compare routes and availability, but ticket purchases are disabled.
        </p>
      )}

      <ResultsContainer
        className={dashboardMode
          ? "w-full min-h-[50vh] px-2 py-7 sm:px-2 sm:py-9 lg:px-3 xl:px-5"
          : "w-full min-h-[50vh] px-4 py-7 sm:px-6 sm:py-9 lg:px-10 xl:px-14"}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-base-content/55">
              {initialFrom || from ? (
                <><MapPin size={15} /> {initialFrom || from} <ArrowRight size={14} /> {initialTo || to}</>
              ) : dashboardMode ? (
                <><BusFront size={15} /> All routes</>
              ) : null}
              {(date || travelDate) && <><span className="mx-1">·</span><CalendarDays size={15} />{date || travelDate}</>}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{dashboardMode ? "Available tickets" : "Available journeys"}</h2>
            <p className="mt-1 text-sm text-base-content/55">Compare departure times, fares and seat availability in one place.</p>
          </div>
          {!query.isPending && !query.isError && (
            <span className="badge badge-neutral px-3 py-3">{filteredTrips.length} {dashboardMode ? (filteredTrips.length === 1 ? "ticket" : "tickets") : (filteredTrips.length === 1 ? "trip" : "trips")}</span>
          )}
        </div>

        <div className="mt-6 grid min-w-0 items-start gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="min-w-0 rounded-3xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5 xl:sticky xl:top-5">
            <div className="flex items-center justify-between pb-3">
              <h3 className="flex items-center gap-2 text-base font-extrabold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><SlidersHorizontal size={17} /></span> Refine your search</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm text-primary"
                onClick={() => setFilters(defaultFilters)}
              >
                Reset
              </button>
            </div>
            <label className="form-control mt-5 gap-2">
              <span className="label-text font-semibold">Search trips</span>
              <span className="input input-info outline-none flex h-10 items-center gap-2 mt-1 mb-2 rounded-xl">
                <Search size={16} className="shrink-0 text-base-content/45" />
                <input
                  type="search"
                  className="min-w-0 w-full bg-transparent text-sm outline-none"
                  placeholder="Bus, operator or city..."
                  value={filters.search}
                  onChange={(event) => setFilter("search", event.target.value)}
                />
                {filters.search && <button type="button" aria-label="Clear trip search" className="text-base-content/45 hover:text-base-content" onClick={() => setFilter("search", "")}><X size={15} /></button>}
              </span>
            </label>
            <label className="form-control gap-2">
              <span className="label-text font-semibold">Sort by</span>
              <select className="select select-info outline-none h-10 w-full rounded-xl mt-1 mb-2" value={filters.sort} onChange={(event) => setFilter("sort", event.target.value as TripFilters["sort"])}>
                <option value="departure">Earliest departure</option>
                <option value="price-low">Lowest price</option>
                <option value="price-high">Highest price</option>
                <option value="duration">Shortest journey</option>
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="label-text font-semibold">Trip status</span>
              <select className="select select-info h-10 w-full rounded-xl mt-1 mb-2 outline-none" value={filters.status} onChange={(event) => setFilter("status", event.target.value as TripFilters["status"])}>
                <option value="all">All statuses</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="BOARDING">Boarding</option>
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="label-text font-semibold">Departure time</span>
              <select className="select select-info h-10 outline-none mt-1 mb-2 w-full rounded-xl" value={filters.departurePeriod} onChange={(event) => setFilter("departurePeriod", event.target.value as TripFilters["departurePeriod"])}>
                <option value="all">Any time</option>
                <option value="morning">Morning · 5am–12pm</option>
                <option value="afternoon">Afternoon · 12pm–5pm</option>
                <option value="evening">Evening · 5pm–9pm</option>
                <option value="night">Night · 9pm–5am</option>
              </select>
            </label>
            <label className="form-control gap-3">
              <span className="label-text font-semibold">Bus type</span>
              <select className="select select-info h-10 outline-none mt-1 mb-2 w-full rounded-xl" value={filters.busType} onChange={(event) => setFilter("busType", event.target.value)}>
                <option value="all">All bus types</option>
                {busTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="form-control mt-6 gap-3">
              <span className="label-text font-semibold">Operator</span>
              <select className="select select-info h-10 outline-none mt-1 mb-2 w-full rounded-xl" value={filters.operator} onChange={(event) => setFilter("operator", event.target.value)}>
                <option value="all">All operators</option>
                {operators.map((operator) => <option key={operator} value={operator}>{operator}</option>)}
              </select>
            </label>
            <div className="mt-5 border-t border-base-300 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Fare range</span>
                <span className="text-right text-xs text-base-content/55">৳{formatFare(minFare)}–৳{formatFare(maxFare)}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="form-control gap-1">
                  <span className="label-text text-xs">Minimum</span>
                  <input
                    type="number"
                    className="input input-info h-10 outline-none mt-1 mb-2 w-full rounded-xl"
                    min={0}
                    max={maxFare}
                    step={50}
                    value={minFare}
                    aria-label="Minimum fare"
                    onChange={(event) => setFilter("minFare", Math.max(0, Math.min(Number(event.target.value) || 0, maxFare)))}
                  />
                </label>
                <label className="form-control gap-1">
                  <span className="label-text text-xs">Maximum</span>
                  <input
                    type="number"
                    className="input input-info h-10 outline-none mt-1 mb-2 w-full rounded-xl"
                    min={minFare}
                    max={fareCeiling}
                    step={50}
                    value={maxFare}
                    aria-label="Maximum fare"
                    onChange={(event) => setFilter("maxFare", Math.max(minFare, Math.min(Number(event.target.value) || 0, fareCeiling)))}
                  />
                </label>
              </div>
            </div>
            <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 border-t border-base-300 pt-5">
              <span className="text-sm font-medium">Seats available only</span>
              <input type="checkbox" className="toggle toggle-info toggle-sm" checked={filters.availableOnly} onChange={(event) => setFilter("availableOnly", event.target.checked)} />
            </label>
          </aside>

          <section aria-live="polite" className="min-w-0">
            {query.isPending ? (
              <div className="grid gap-4" aria-label="Loading trips">
                {[1, 2, 3].map((item) => <div key={item} className="skeleton h-48 w-full rounded-2xl" />)}
              </div>
            ) : query.isError ? (
              <div className="rounded-2xl border border-error/30 bg-error/5 p-6">
                <h3 className="text-lg font-bold">We couldn’t load trips</h3>
                <p className="mt-2 text-sm text-base-content/65">{query.error instanceof Error ? query.error.message : "Please try searching again."}</p>
                <button type="button" className="btn btn-primary btn-sm mt-4" onClick={() => void query.refetch()}>Try again</button>
              </div>
            ) : trips.length === 0 ? (
              <div className="rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-base-200 text-base-content/50"><Search size={24} /></span>
                <h3 className="mt-4 text-xl font-bold">{dashboardMode ? "No tickets available right now" : "No trips found for this search"}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/60">Try another date or route. We show trips published by operators in the TicketFlow database.</p>
              </div>
            ) : filteredTrips.length === 0 ? (
              <div className="rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
                <h3 className="text-xl font-bold">{dashboardMode ? "No tickets match these filters" : "No trips match these filters"}</h3>
                <p className="mt-2 text-sm text-base-content/60">Reset filters to see all trips for this route.</p>
                <button type="button" className="btn btn-primary btn-sm mt-4" onClick={() => setFilters(defaultFilters)}>Reset filters</button>
              </div>
            ) : (
              <div
                className="grid min-w-0 gap-4"
                aria-label="Trip results"
              >
                {query.isFetching && <p className="text-xs text-base-content/50">Refreshing trip availability…</p>}
                {filteredTrips.map((trip) => <TripCard key={trip.id} trip={trip} canPurchase={canPurchase} />)}
              </div>
            )}
          </section>
        </div>
        <p className="mt-8 flex items-start gap-2 text-xs leading-5 text-base-content/45">
          <CheckCircle2 className="mt-0.5 shrink-0" size={15} />
          {canPurchase
            ? "Trip and seat availability come from TicketFlow. Payments use Stripe Checkout; tickets are confirmed only after payment verification."
            : "Trip and seat availability are shown for browsing only. Seller accounts cannot purchase tickets."}
        </p>
      </ResultsContainer>
    </>
  );
}
