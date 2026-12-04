"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowDownUp, BusFront, CalendarDays, LoaderCircle, Pencil, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const busTypes = ["AC", "Non-AC", "Business Class", "Sleeper"] as const;
const tripStatuses = ["SCHEDULED", "BOARDING", "DEPARTED", "COMPLETED", "CANCELLED"] as const;

export type AdminManagedTrip = {
  id: string;
  busName: string;
  busType: string;
  departureAt: string | Date;
  arrivalAt: string | Date;
  fare: number;
  totalSeats: number;
  status: string;
  route: { origin: string; destination: string };
  operator: { companyName: string };
  bookingCount: number;
  soldSeats: number;
};

function formatDeparture(value: string | Date) {
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function dateTimeLocalValue(value: string | Date) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function tripTone(status: string) {
  if (status === "SCHEDULED") return "badge-success";
  if (status === "BOARDING") return "badge-info";
  if (status === "CANCELLED") return "badge-error";
  return "badge-ghost";
}

export function AdminTripManager({ trips, fareCurrency }: { trips: AdminManagedTrip[]; fareCurrency: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminManagedTrip | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminManagedTrip | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingDelete || deletingId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPendingDelete(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingDelete, deletingId]);

  async function saveTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || saving) return;
    const formData = new FormData(event.currentTarget);
    const payload = {
      origin: String(formData.get("origin") ?? "").trim(),
      destination: String(formData.get("destination") ?? "").trim(),
      busName: String(formData.get("busName") ?? "").trim(),
      busType: String(formData.get("busType") ?? ""),
      departureAt: new Date(String(formData.get("departureAt"))).toISOString(),
      arrivalAt: new Date(String(formData.get("arrivalAt"))).toISOString(),
      fare: Number(formData.get("fare")),
      totalSeats: Number(formData.get("totalSeats")),
      status: String(formData.get("status") ?? "")
    };

    setSaving(true);
    try {
      const response = await fetch(`/api/dashboard/admin/trips/${encodeURIComponent(editing.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json() as { error?: string; id?: string };
      if (!response.ok || !result.id) throw new Error(result.error ?? "Could not update this trip.");
      toast.success("Trip updated.");
      setEditing(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this trip.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTrip() {
    const trip = pendingDelete;
    if (!trip || deletingId) return;
    if (trip.bookingCount > 0) {
      toast.error("Trips with booking history cannot be deleted. Cancel the trip to preserve its records.");
      setPendingDelete(null);
      return;
    }

    setDeletingId(trip.id);
    try {
      const response = await fetch(`/api/dashboard/admin/trips/${encodeURIComponent(trip.id)}`, { method: "DELETE" });
      const result = await response.json() as { error?: string; deleted?: boolean };
      if (!response.ok || !result.deleted) throw new Error(result.error ?? "Could not delete this trip.");
      setPendingDelete(null);
      toast.success("Trip deleted.", { duration: 1000 });
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete this trip.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      {trips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-base-300 bg-base-100 px-5 py-14 text-center">
          <BusFront className="mx-auto text-base-content/35" size={26} />
          <h2 className="mt-3 font-bold">No matching trips</h2>
          <p className="mt-1 text-sm text-base-content/55">Try a different search or trip status.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {trips.map((trip) => (
            <article key={trip.id} className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BusFront size={19} /></span>
                  <div className="min-w-0">
                    <p className="break-words font-bold">{trip.route.origin} <span aria-hidden="true">→</span> {trip.route.destination}</p>
                    <p className="mt-1 truncate text-sm text-base-content/60">{trip.operator.companyName} · {trip.busName} · {trip.busType}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-base-content/50">
                      <span className="inline-flex items-center gap-1"><CalendarDays size={13} /> {formatDeparture(trip.departureAt)}</span>
                      <span className="inline-flex items-center gap-1"><Users size={13} /> {trip.soldSeats}/{trip.totalSeats} seats</span>
                      <span>{trip.bookingCount} {trip.bookingCount === 1 ? "booking" : "bookings"}</span>
                    </p>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                  <div className="sm:text-right">
                    <p className="text-sm font-bold">{fareCurrency} {trip.fare.toLocaleString("en-BD")}</p>
                    <span className={`badge badge-sm mt-1 ${tripTone(trip.status)}`}>{trip.status.toLowerCase()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-info btn-sm gap-1" type="button" onClick={() => setEditing(trip)}>
                      <Pencil size={14} /><span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                      className="btn btn-error outline-cyan-200 btn-sm gap-1"
                      type="button"
                      disabled={trip.bookingCount > 0 || deletingId === trip.id}
                      title={trip.bookingCount > 0 ? "Trips with booking history cannot be deleted" : "Delete trip"}
                      onClick={() => setPendingDelete(trip)}
                    >
                      {deletingId === trip.id ? <LoaderCircle className="animate-spin" size={14} /> : <Trash2 size={14} />}
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deletingId) setPendingDelete(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="admin-delete-trip-title"
            aria-describedby="admin-delete-trip-description"
            className="w-full max-w-md rounded-xl border border-base-300 bg-base-100 p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-error/10 text-error">
                <Trash2 size={19} />
              </span>
              <div>
                <h2 id="admin-delete-trip-title" className="text-lg font-semibold">Delete this ticket?</h2>
                <p id="admin-delete-trip-description" className="mt-2 text-sm leading-6 text-base-content/65">
                  This permanently deletes <span className="font-semibold text-base-content">{pendingDelete.busName}</span> on the {pendingDelete.route.origin} to {pendingDelete.route.destination} route. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <button
                type="button"
                className="btn btn-ghost"
                autoFocus
                disabled={deletingId === pendingDelete.id}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-error"
                disabled={deletingId === pendingDelete.id}
                onClick={() => void deleteTrip()}
              >
                {deletingId === pendingDelete.id && <LoaderCircle className="animate-spin" size={16} />}
                {deletingId === pendingDelete.id ? "Deleting…" : "Delete ticket"}
              </button>
            </div>
          </section>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-3 backdrop-blur-sm sm:p-6">
          <section role="dialog" aria-modal="true" aria-labelledby="admin-edit-trip-title" className="my-auto max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-base-300 bg-base-100 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-base-300 bg-base-100/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Platform inventory</p>
                <h2 id="admin-edit-trip-title" className="mt-1 text-xl font-black">Edit trip</h2>
              </div>
              <button className="btn btn-ghost btn-sm" type="button" disabled={saving} onClick={() => setEditing(null)}>Close</button>
            </div>
            <form className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6" onSubmit={(event) => void saveTrip(event)}>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Origin</span><input className="input input-bordered" name="origin" minLength={2} maxLength={100} defaultValue={editing.route.origin} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Destination</span><input className="input input-bordered" name="destination" minLength={2} maxLength={100} defaultValue={editing.route.destination} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Bus name</span><input className="input input-bordered" name="busName" minLength={2} maxLength={100} defaultValue={editing.busName} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Bus type</span><select className="select select-bordered" name="busType" defaultValue={editing.busType}>{busTypes.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Departure</span><input className="input input-bordered" name="departureAt" type="datetime-local" defaultValue={dateTimeLocalValue(editing.departureAt)} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Arrival</span><input className="input input-bordered" name="arrivalAt" type="datetime-local" defaultValue={dateTimeLocalValue(editing.arrivalAt)} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Fare ({fareCurrency})</span><input className="input input-bordered" name="fare" type="number" min="1" max="100000" defaultValue={editing.fare} required /></label>
              <label className="form-control gap-2"><span className="text-sm font-semibold">Total seats</span><input className="input input-bordered" name="totalSeats" type="number" min="4" max="80" defaultValue={editing.totalSeats} required /></label>
              <label className="form-control gap-2 sm:col-span-2"><span className="text-sm font-semibold">Trip status</span><select className="select select-bordered" name="status" defaultValue={editing.status}>{tripStatuses.map((value) => <option key={value} value={value}>{value.toLowerCase()}</option>)}</select></label>
              {editing.bookingCount > 0 && (
                <p className="rounded-xl bg-info/10 p-3 text-xs leading-5 text-base-content/70 sm:col-span-2">
                  This trip has booking history. It cannot be deleted, and seat capacity cannot be reduced below seats already reserved.
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-base-300 pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
                <button className="btn btn-ghost" type="button" disabled={saving} onClick={() => setEditing(null)}>Cancel</button>
                <button className="btn btn-primary gap-2" type="submit" disabled={saving}>
                  {saving ? <LoaderCircle className="animate-spin" size={16} /> : <ArrowDownUp size={16} />}
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
