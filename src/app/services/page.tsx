import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BusFront,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  MapPin,
  MapPinned,
  Search,
  ShieldCheck,
  Sparkles,
  TicketCheck
} from "lucide-react";
import serviceBusImage from "@/assets/bus-7.jpg";
import { Navbar } from "@/components/navbar";
import { ScrollMotion } from "@/components/scroll-motion";
import { TicketSearchLink } from "@/components/ticket-search-link";

export const metadata: Metadata = {
  title: "Services | TicketFlow",
  description: "Explore TicketFlow trip discovery, seat selection, secure booking, and account tools."
};

const services = [
  {
    icon: MapPinned,
    number: "01",
    eyebrow: "Discover",
    title: "Find a trip that fits",
    description: "Search by origin, destination, and travel date, then compare the journey information available for your route.",
    action: "Explore trips",
    href: "/search"
  },
  {
    icon: CreditCard,
    number: "02",
    eyebrow: "Book",
    title: "Choose seats and check out",
    description: "Review available seats and passenger details, then continue through secure Stripe checkout.",
    action: "Start a search",
    href: "/search"
  },
  {
    icon: LayoutDashboard,
    number: "03",
    eyebrow: "Manage",
    title: "Keep your details close",
    description: "Return to your dashboard to review your bookings, payments, and profile information.",
    action: "Open dashboard",
    href: "/dashboard"
  }
];

const journeySteps = [
  { icon: Search, title: "Search", description: "Set your route and travel date." },
  { icon: CalendarDays, title: "Compare", description: "Check schedules, fares, and availability." },
  { icon: TicketCheck, title: "Book", description: "Select seats and complete checkout." }
];

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <ScrollMotion />
      <main>
        <section className="relative isolate overflow-hidden bg-linear-to-br from-primary/10 via-base-100 to-secondary/10 px-5 py-16 sm:px-7 md:py-20 lg:px-10 lg:py-24">
          <div className="pointer-events-none absolute -left-40 -top-32 -z-10 h-112 w-md rounded-full bg-secondary/15 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div data-motion-hero>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-base-100/80 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-primary shadow-sm backdrop-blur">
                <BusFront size={15} /> TicketFlow services
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                The right tools for every part of your trip.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-base-content/65 sm:text-lg sm:leading-8">
                From exploring routes to keeping booking details organized, TicketFlow makes the travel flow easier to follow.
              </p>
              <TicketSearchLink className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-5 font-bold text-primary-content shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl">
                Explore available trips <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </TicketSearchLink>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-base-content/60">
                <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-success" /> Secure checkout</span>
                <span className="flex items-center gap-2"><TicketCheck size={16} className="text-primary" /> Digital booking details</span>
              </div>
            </div>

            <figure data-motion-parallax className="relative isolate min-h-72 overflow-hidden rounded-4xl border border-base-300 shadow-2xl shadow-primary/10 sm:min-h-100">
              <Image
                src={serviceBusImage}
                alt="Coach travelling along a coastal road"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-white/75">From search to seat</p>
                  <p className="mt-2 text-2xl font-black sm:text-3xl">Your journey, in a few clear steps.</p>
                </div>
                <span className="hidden rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-md sm:inline-flex"><BusFront size={22} /></span>
              </div>
            </figure>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-7 md:py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div data-motion-reveal className="mb-9 max-w-2xl">
              <p className="font-bold uppercase tracking-[.2em] text-primary">Explore what you can do</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Useful services, all connected.</h2>
              <p className="mt-4 leading-7 text-base-content/60">Start with a route, book the seats you need, and return to your account when you want the details.</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {services.map(({ icon: Icon, number, eyebrow, title, description, action, href }) => (
                <article key={number} data-motion-reveal className="group flex min-h-72 flex-col rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110"><Icon size={23} /></span>
                    <span className="text-sm font-bold tracking-[.18em] text-base-content/35">{number}</span>
                  </div>
                  <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-primary">{eyebrow}</p>
                  <h3 className="mt-2 text-xl font-bold">{title}</h3>
                  <p className="mt-3 flex-1 leading-7 text-base-content/60">{description}</p>
                  {href === "/search" ? (
                    <TicketSearchLink className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl px-3 font-bold text-primary transition-colors hover:bg-primary/10">
                      {action} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </TicketSearchLink>
                  ) : (
                    <Link href={href} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl px-3 font-bold text-primary transition-colors hover:bg-primary/10">
                      {action} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-base-200 px-5 py-16 sm:px-7 md:py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div data-motion-reveal className="mx-auto max-w-2xl text-center">
              <p className="font-bold uppercase tracking-[.2em] text-primary">A simpler flow</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">One journey, three clear steps.</h2>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {journeySteps.map(({ icon: Icon, title, description }, index) => (
                <article key={title} data-motion-reveal className="relative rounded-3xl border border-base-300 bg-base-100 p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-primary/15 to-secondary/15 text-primary"><Icon size={22} /></span>
                    <span className="text-xs font-bold tracking-[.18em] text-base-content/40">STEP 0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{title}</h3>
                  <p className="mt-2 leading-6 text-base-content/60">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>


        <section className="relative overflow-hidden px-5 py-16 sm:px-7 md:py-24 lg:px-10">

          {/* Background gradient */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-50 via-white to-cyan-50 dark:from-[#050b16] dark:via-[#091629] dark:to-[#062536]" />

          <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-blue-400/15 blur-[110px] dark:bg-blue-700/15" />
          <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-cyan-400/15 blur-[110px] dark:bg-cyan-700/15" />

          <div
            data-motion-reveal
            className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl border border-blue-200/70 bg-linear-to-br from-white via-blue-50 to-cyan-100 p-7 shadow-xl shadow-blue-900/5 dark:border-slate-700/70 dark:from-[#0c192d] dark:via-[#10243b] dark:to-[#082c3a] dark:shadow-2xl dark:shadow-black/30 sm:p-10 lg:p-14"
          >

            {/* Decorative circles */}
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-blue-400/20 dark:border-blue-400/10" />
            <div className="pointer-events-none absolute -right-10 -top-14 h-60 w-60 rounded-full border border-cyan-400/20 dark:border-cyan-400/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">

              {/* Left content */}
              <div className="max-w-2xl">

                {/* Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                    <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Ready for your next adventure?
                </div>

                {/* Heading */}
                <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
                  Your next journey
                  <span className="mt-2 block bg-linear-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-400 dark:to-cyan-300">
                    starts right here.
                  </span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300/70 sm:text-base sm:leading-8">
                  Discover your destination, compare available bus schedules,
                  choose your preferred seats, and manage your tickets
                  with a simple and convenient booking experience.
                </p>

                {/* Feature highlights */}
                <div className="mt-7 flex flex-wrap gap-3">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200/70 bg-white/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                    <MapPin size={16} className="text-blue-600 dark:text-blue-400" />
                    Explore routes
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/70 bg-white/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                    <Armchair size={16} className="text-cyan-600 dark:text-cyan-400" />
                    Choose seats
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200/70 bg-white/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                    <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
                    Secure booking
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">

                  <TicketSearchLink className="group relative inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-linear-to-r from-blue-600 via-blue-500 to-cyan-500 px-7 font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/25 active:translate-y-0 sm:w-auto">
                    <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <TicketCheck size={19} className="relative" />
                    <span className="relative">Search buses</span>
                    <ArrowRight size={18} className="relative transition-transform duration-300 group-hover:translate-x-1.5" />
                  </TicketSearchLink>

                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <ShieldCheck size={17} className="text-emerald-500" />
                    Simple and convenient ticket management
                  </div>
                </div>
              </div>

              {/* Right: Travel preview card */}
              <div className="relative mx-auto w-full max-w-md">

                <div className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-white/80 p-5 shadow-xl shadow-blue-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60 dark:shadow-black/20 sm:p-7">

                  {/* Card header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Your travel starts here
                      </p>
                      <h3 className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                        Journey Preview
                      </h3>
                    </div>

                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                      <BusFront size={22} />
                    </div>
                  </div>

                  {/* Route visualization */}
                  <div className="mt-7 rounded-2xl bg-linear-to-br from-blue-50 to-cyan-50 p-5 dark:from-slate-800 dark:to-slate-800/70">

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Departure
                        </p>
                        <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                          Your City
                        </p>
                      </div>

                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-blue-200 bg-white text-blue-600 dark:border-slate-600 dark:bg-slate-700 dark:text-cyan-400">
                        <ArrowRight size={18} />
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Destination
                        </p>
                        <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                          Your Choice
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-blue-200/70 pt-4 text-xs font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      <CalendarDays size={15} className="text-blue-600 dark:text-blue-400" />
                      Select your preferred travel date
                    </div>
                  </div>

                  {/* Booking features */}
                  <div className="mt-5 space-y-4">

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                          <Armchair size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            Seat selection
                          </p>
                          <p className="text-xs text-slate-400">
                            Choose your preferred seat
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 size={19} className="text-emerald-500" />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
                          <TicketCheck size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            Digital tickets
                          </p>
                          <p className="text-xs text-slate-400">
                            Access your booking details
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 size={19} className="text-emerald-500" />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                          <ShieldCheck size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            Booking security
                          </p>
                          <p className="text-xs text-slate-400">
                            Convenient ticket management
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 size={19} className="text-emerald-500" />
                    </div>

                  </div>

                  {/* Bottom note */}
                  <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/80 p-3 dark:border-emerald-500/15 dark:bg-emerald-500/5">
                    <Sparkles size={17} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Your next trip is just a few clicks away.
                    </p>
                  </div>

                </div>

                {/* Floating decorative glow */}
                <div className="pointer-events-none absolute -bottom-5 -right-5 -z-10 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
              </div>

            </div>
          </div>
        </section>
      </main>
    </>
  );
}
