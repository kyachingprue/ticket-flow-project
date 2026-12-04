"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BusFront,
  CalendarDays,
  CircleDot,
  Filter,
  MapPin,
  RotateCcw,
  Route,
  Search,
  TicketCheck
} from "lucide-react";
import {
  getBangladeshPlaceCoordinates,
  type AdminMapRoute,
  type AdminMapTrip,
} from "@/lib/bangladesh-map";

const LeafletRouteMap = dynamic(
  () => import("./leaflet-route-map").then((module) => module.LeafletRouteMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[420px] place-items-center bg-base-200 text-sm text-base-content/55 sm:h-[520px]">
        Loading the Bangladesh map…
      </div>
    )
  }
);

function isActiveTrip(status: string) {
  return status === "SCHEDULED" || status === "BOARDING";
}

function formatDeparture(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function buildRouteGroups(trips: AdminMapTrip[]): AdminMapRoute[] {
  const grouped = new Map<string, AdminMapRoute>();

  for (const trip of trips) {
    const originCoordinates = getBangladeshPlaceCoordinates(trip.route.origin);
    const destinationCoordinates = getBangladeshPlaceCoordinates(trip.route.destination);
    if (!originCoordinates || !destinationCoordinates) continue;

    const key = `${trip.route.origin.toLocaleLowerCase("en")}→${trip.route.destination.toLocaleLowerCase("en")}`;
    const group = grouped.get(key) ?? {
      key,
      origin: trip.route.origin,
      destination: trip.route.destination,
      originCoordinates,
      destinationCoordinates,
      trips: [],
      activeCount: 0,
      nextDeparture: null
    };
    group.trips.push(trip);
    if (isActiveTrip(trip.status)) group.activeCount += 1;
    if (
      isActiveTrip(trip.status) &&
      (!group.nextDeparture || trip.departureAt < group.nextDeparture)
    ) {
      group.nextDeparture = trip.departureAt;
    }
    grouped.set(key, group);
  }

  return Array.from(grouped.values()).sort((a, b) => b.trips.length - a.trips.length);
}

export function AdminRouteMap({ trips }: { trips: AdminMapTrip[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("en");
    return trips.filter((trip) => {
      const matchesStatus = statusFilter === "ALL" || trip.status === statusFilter;
      const matchesSearch = !query || [
        trip.route.origin,
        trip.route.destination,
        trip.operator.companyName,
        trip.busName
      ].some((value) => value.toLocaleLowerCase("en").includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [trips, search, statusFilter]);
  const routeGroups = useMemo(() => buildRouteGroups(filteredTrips), [filteredTrips]);
  const mappedTripCount = trips.filter((trip) =>
    getBangladeshPlaceCoordinates(trip.route.origin) &&
    getBangladeshPlaceCoordinates(trip.route.destination)
  ).length;
  const activeTripCount = trips.filter((trip) => isActiveTrip(trip.status)).length;
  const stats = [
    { label: "Platform trips", value: trips.length.toLocaleString("en-BD"), icon: BusFront, tone: "bg-primary/10 text-primary" },
    { label: "Mapped routes", value: buildRouteGroups(trips).length.toLocaleString("en-BD"), icon: Route, tone: "bg-secondary/10 text-secondary" },
    { label: "Scheduled / boarding", value: activeTripCount.toLocaleString("en-BD"), icon: TicketCheck, tone: "bg-success/10 text-success" },
    { label: "Map coverage", value: `${trips.length ? Math.round((mappedTripCount / trips.length) * 100) : 0}%`, icon: MapPin, tone: "bg-info/10 text-info" }
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <header className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-base-100 shadow-sm">
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5 p-5 sm:p-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <MapPin size={14} /> Platform intelligence
            </p>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Bangladesh route map</h1>
            <p className="mt-2 text-sm leading-6 text-base-content/60">
              Explore bus connections and trip activity across Bangladesh on a free OpenStreetMap view.
            </p>
          </div>
          <Link href="/dashboard/admin/tickets" className="btn btn-primary btn-sm gap-2">
            Manage tickets <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <section aria-label="Map statistics" className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-base-content/60">{label}</p>
              <span className={`rounded-xl p-2 ${tone}`}><Icon size={18} /></span>
            </div>
            <p className="mt-3 break-words text-2xl font-black tracking-tight">{value}</p>
          </article>
        ))}
      </section>

      {trips.length > mappedTripCount && (
        <p role="status" className="mt-4 rounded-xl border border-warning/25 bg-warning/10 px-4 py-3 text-sm text-base-content/70">
          {trips.length - mappedTripCount} trip{trips.length - mappedTripCount === 1 ? "" : "s"} use locations without saved map coordinates. They remain available in the ticket directory.
        </p>
      )}

      <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.8fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-black">Live route overview</h2>
              <p className="mt-1 text-xs text-base-content/50">{routeGroups.length} routes matching your filters</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
              <CircleDot size={13} /> Open map
            </span>
          </div>
          <div className="relative h-[420px] min-w-0 sm:h-[520px] lg:h-[600px]">
            <LeafletRouteMap
              routes={routeGroups}
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
            />
            {routeGroups.length === 0 && (
              <div className="pointer-events-none absolute inset-x-4 top-4 z-[500] rounded-xl border border-base-300 bg-base-100/95 p-3 text-center text-sm font-medium shadow-md sm:inset-x-10">
                No mapped routes match these filters.
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-300 px-4 py-3 text-xs text-base-content/50 sm:px-5">
            <span>Route lines connect city centers and are approximate, not turn-by-turn directions.</span>
            <span>Map data © OpenStreetMap contributors</span>
          </div>
        </section>

        <aside className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <Filter size={17} className="text-primary" />
            <h2 className="font-black">Explore routes</h2>
          </div>
          <div className="mt-4 grid gap-3">
            <label className="form-control">
              <span className="label-text mb-1.5 text-xs font-semibold text-base-content/55">Search route, operator or bus</span>
              <span className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedRoute(null);
                  }}
                  className="input input-bordered w-full pl-9"
                  placeholder="e.g. Dhaka or Green Line"
                />
              </span>
            </label>
            <label className="form-control">
              <span className="label-text mb-1.5 text-xs font-semibold text-base-content/55">Trip status</span>
              <select
                className="select select-bordered w-full"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setSelectedRoute(null);
                }}
              >
                <option value="ALL">All trip statuses</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="BOARDING">Boarding</option>
                <option value="DEPARTED">Departed</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </label>
            {(search || statusFilter !== "ALL" || selectedRoute) && (
              <button
                type="button"
                className="btn btn-ghost btn-sm justify-start gap-2"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setSelectedRoute(null);
                }}
              >
                <RotateCcw size={14} /> Reset filters and selection
              </button>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-base-300 pt-4">
            <p className="text-sm font-bold">Routes</p>
            <span className="badge badge-ghost">{routeGroups.length}</span>
          </div>
          {routeGroups.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-base-300 px-4 py-8 text-center">
              <Route className="mx-auto text-base-content/35" size={23} />
              <p className="mt-2 text-sm font-semibold">No routes found</p>
              <p className="mt-1 text-xs text-base-content/50">Try another search or status.</p>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-base-300">
              {routeGroups.map((route) => (
                <li key={route.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedRoute(route.key === selectedRoute ? null : route.key)}
                    aria-pressed={selectedRoute === route.key}
                    className={`w-full rounded-xl px-3 py-3 text-left transition-colors ${selectedRoute === route.key ? "bg-primary/10" : "hover:bg-base-200"}`}
                  >
                    <span className="flex items-start gap-2">
                      <MapPin size={15} className="mt-0.5 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold">{route.origin} <ArrowRight className="mx-0.5 inline" size={12} /> {route.destination}</span>
                          <span className="badge badge-primary badge-sm shrink-0">{route.trips.length}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-base-content/50">
                          <span className="inline-flex items-center gap-1"><TicketCheck size={12} /> {route.activeCount} active</span>
                          {route.nextDeparture && (
                            <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> Next {formatDeparture(route.nextDeparture)}</span>
                          )}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
