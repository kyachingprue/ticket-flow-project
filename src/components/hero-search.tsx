"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowLeftRight, ArrowRight, CalendarDays, MapPin, Search, ShieldCheck } from "lucide-react";

const cities = ["Dhaka", "Chattogram", "Cox's Bazar", "Sylhet", "Rajshahi", "Khulna"];

function getLocalDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().split("T")[0];
}

const subscribeToLocalDate = () => () => {};
const getServerDate = () => "";

export function HeroSearch() {
  const [from, setFrom] = useState("Dhaka");
  const [to, setTo] = useState("Chattogram");
  const minDate = useSyncExternalStore(subscribeToLocalDate, getLocalDate, getServerDate);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const fieldWrap =
    "flex h-14 w-full items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15";

  return (
    <form
      action="/search"
      className="w-full rounded-2xl border border-white/20 bg-base-100/85 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-5 lg:p-6"
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr_1fr_auto] lg:items-end">
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[.14em] text-base-content/60">Leaving from</span>
          <span className={fieldWrap}>
            <MapPin className="shrink-0 text-primary" size={19} />
            <select
              name="from"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full cursor-pointer bg-transparent font-semibold outline-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="button"
          onClick={swap}
          aria-label="Swap origin and destination"
          className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-base-300 bg-base-100 text-primary shadow-sm transition hover:rotate-180 hover:border-primary hover:bg-primary hover:text-primary-content lg:mb-1"
        >
          <ArrowLeftRight size={18} className="rotate-90 lg:rotate-0" />
        </button>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[.14em] text-base-content/60">Going to</span>
          <span className={fieldWrap}>
            <MapPin className="shrink-0 text-secondary" size={19} />
            <select
              name="to"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full cursor-pointer bg-transparent font-semibold outline-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[.14em] text-base-content/60">Journey date</span>
          <span className={fieldWrap}>
            <CalendarDays className="shrink-0 text-primary" size={19} />
            <input
              name="date"
              type="date"
              min={minDate}
              required
              className="w-full bg-transparent font-semibold outline-none"
            />
          </span>
        </label>

        <button
          type="submit"
          className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-primary to-secondary px-7 font-bold text-primary-content shadow-lg shadow-primary/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary lg:w-auto"
        >
          <Search size={19} />
          Search
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-base-content/60">
        <ShieldCheck size={14} className="text-success" /> Review every trip before you book.
      </p>
    </form>
  );
}
