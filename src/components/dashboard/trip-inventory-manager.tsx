"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BusFront,
  CalendarDays,
  MapPin,
  Plus,
  Ticket,
  Users
} from "lucide-react";
import { bangladeshDivisions } from "@/lib/bangladesh-divisions";

type ManagedTrip = {
  id: string;
  busName: string;
  busType: string;
  departureAt: string | Date;
  arrivalAt: string | Date;
  fare: number;
  totalSeats: number;
  status: string;
  soldSeats: number;
  route: { origin: string; destination: string };
};

const fieldClass = "input input-bordered w-full bg-base-100";

function formatDeparture(value: string | Date) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function TripInventoryManager({
  trips,
  needsOperator,
  suggestedCompanyName,
  fareCurrency,
  createTripUrl
}: {
  trips: ManagedTrip[];
  needsOperator: boolean;
  suggestedCompanyName: string;
  fareCurrency: string;
  createTripUrl: string;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function createTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch(createTripUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: String(formData.get("companyName") ?? ""),
          supportPhone: String(formData.get("supportPhone") ?? ""),
          origin: String(formData.get("origin") ?? ""),
          destination: String(formData.get("destination") ?? ""),
          busName: String(formData.get("busName") ?? ""),
          busType: String(formData.get("busType") ?? ""),
          departureAt: new Date(String(formData.get("departureAt"))).toISOString(),
          arrivalAt: new Date(String(formData.get("arrivalAt"))).toISOString(),
          fare: Number(formData.get("fare")),
          totalSeats: Number(formData.get("totalSeats"))
        })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not create this ticket.");
      form.reset();
      setSuccess("Your trip is live and has been added to the ticket inventory.");
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not create this ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Plus size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-primary">New inventory</p>
            <h2 className="mt-1 text-xl font-black">Create a bus trip</h2>
            <p className="mt-1 text-sm leading-6 text-base-content/55">Add a route, schedule, fare and seat capacity. Your trip becomes available in ticket search.</p>
          </div>
        </div>

        <form className="mt-6 space-y-6" onSubmit={createTrip}>
          {!needsOperator && (
            <>
              <input type="hidden" name="companyName" value={suggestedCompanyName} />
              <input type="hidden" name="supportPhone" value="" />
            </>
          )}
          {needsOperator && (
            <fieldset className="grid gap-4 rounded-2xl border border-base-300 p-4 sm:grid-cols-2 sm:p-5">
              <legend className="px-2 text-sm font-bold">Your transport company</legend>
              <label className="form-control gap-2">
                <span className="text-sm font-semibold">Company name</span>
                <input className={fieldClass} name="companyName" defaultValue={suggestedCompanyName} minLength={2} maxLength={100} required />
              </label>
              <label className="form-control gap-2">
                <span className="text-sm font-semibold">Support phone <span className="font-normal text-base-content/45">(optional)</span></span>
                <input className={fieldClass} name="supportPhone" type="tel" maxLength={30} />
              </label>
            </fieldset>
          )}

          <fieldset className="grid gap-4 rounded-2xl border border-base-300 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
            <legend className="px-2 text-sm font-bold">Route & vehicle</legend>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Origin division</span>
              <select className="select select-bordered w-full bg-base-100" name="origin" defaultValue="" required>
                <option value="" disabled>Select origin division</option>
                {bangladeshDivisions.map((division) => <option key={division} value={division}>{division}</option>)}
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Destination division</span>
              <select className="select select-bordered w-full bg-base-100" name="destination" defaultValue="" required>
                <option value="" disabled>Select destination division</option>
                {bangladeshDivisions.map((division) => <option key={division} value={division}>{division}</option>)}
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Bus / fleet name</span>
              <input className={fieldClass} name="busName" placeholder="Coach 01" minLength={2} maxLength={100} required />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Coach type</span>
              <select className="select select-bordered w-full bg-base-100" name="busType" defaultValue="AC">
                <option value="AC">AC</option>
                <option value="Non-AC">Non-AC</option>
                <option value="Business Class">Business class</option>
                <option value="Sleeper">Sleeper</option>
              </select>
            </label>
          </fieldset>

          <fieldset className="grid gap-4 rounded-2xl border border-base-300 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
            <legend className="px-2 text-sm font-bold">Schedule & pricing</legend>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Departure</span>
              <input className={fieldClass} name="departureAt" type="datetime-local" required />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Arrival</span>
              <input className={fieldClass} name="arrivalAt" type="datetime-local" required />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Fare ({fareCurrency} / seat)</span>
              <input className={fieldClass} name="fare" type="number" min="1" max="100000" step="1" placeholder="850" required />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-semibold">Total seats</span>
              <input className={fieldClass} name="totalSeats" type="number" min="4" max="80" step="1" defaultValue="40" required />
            </label>
          </fieldset>

          {(error || success) && (
            <p role={error ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${error ? "bg-error/10 text-error" : "bg-success/10 text-success"}`}>
              {error || success}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-base-content/50">Trips need a future departure. Fare and seat limits are validated before publishing.</p>
            <button type="submit" className="btn btn-primary gap-2" disabled={isSubmitting}>
              {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : <Plus size={16} />}
              {isSubmitting ? "Publishing…" : "Publish trip"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-7 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">Your inventory</p>
            <h2 className="mt-1 text-xl font-black">Created trips</h2>
          </div>
          <span className="badge badge-ghost px-3 py-4">{trips.length} {trips.length === 1 ? "trip" : "trips"}</span>
        </div>

        {trips.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-base-300 px-5 py-12 text-center">
            <Ticket className="mx-auto text-base-content/35" size={28} />
            <h3 className="mt-3 font-bold">Your first trip starts here</h3>
            <p className="mt-1 text-sm text-base-content/55">Publish a route above and its live inventory will appear in this list.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {trips.map((trip) => {
              const availability = Math.max(0, trip.totalSeats - trip.soldSeats);
              const fillPercent = Math.min(100, Math.round((trip.soldSeats / trip.totalSeats) * 100));
              const upcoming = new Date(trip.departureAt) > new Date();
              return (
                <article key={trip.id} className="rounded-2xl border border-base-300 p-4 transition hover:border-primary/30 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BusFront size={20} /></span>
                      <div className="min-w-0">
                        <p className="truncate font-bold">{trip.busName} <span className="font-normal text-base-content/50">· {trip.busType}</span></p>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-base-content/65">
                          <MapPin size={14} className="text-primary" /> {trip.route.origin} <ArrowRight size={13} /> {trip.route.destination}
                        </p>
                      </div>
                    </div>
                    <span className={`badge ${upcoming ? "badge-success" : "badge-ghost"}`}>{upcoming ? "Scheduled" : trip.status.toLowerCase()}</span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <p className="flex items-center gap-2 text-base-content/65"><CalendarDays size={15} />{formatDeparture(trip.departureAt)}</p>
                    <p className="flex items-center gap-2 text-base-content/65"><Users size={15} />{trip.soldSeats} sold · {availability} open</p>
                    <p className="flex items-center gap-2 font-semibold"><Ticket size={15} className="text-primary" />{fareCurrency} {trip.fare.toLocaleString("en-BD")} / seat</p>
                  </div>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-base-200">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${fillPercent}%` }} />
                  </div>
                  <p className="mt-2 text-right text-xs text-base-content/45">{fillPercent}% of seats sold</p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
