import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BusFront,
  Headphones,
  MapPin,
  ShieldCheck,
  Sparkles,
  TicketCheck,
  Zap
} from "lucide-react";
import aboutBusImage from "@/assets/bus-1.jpg";
import { Navbar } from "@/components/navbar";
import { ScrollMotion } from "@/components/scroll-motion";
import { TicketSearchLink } from "@/components/ticket-search-link";

export const metadata: Metadata = {
  title: "About TicketFlow",
  description: "Learn how TicketFlow makes bus journeys easier to discover, book, and manage."
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <ScrollMotion />
      <main>
        <section className="relative isolate overflow-hidden bg-linear-to-br from-primary/10 via-base-100 to-secondary/10 px-5 py-16 sm:px-7 md:py-20 lg:px-10 lg:py-24">
          <div className="pointer-events-none absolute -right-36 -top-32 -z-10 h-112 w-md rounded-full bg-primary/15 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
            <div data-motion-hero>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-base-100/80 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-primary shadow-sm backdrop-blur">
                <BusFront size={15} /> About TicketFlow
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                Good journeys begin with a clearer plan.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-base-content/65 sm:text-lg sm:leading-8">
                TicketFlow brings the important parts of bus travel into one place—from finding a route to keeping your ticket details close.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/services" className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-primary px-5 font-bold text-primary-content shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl sm:w-fit">
                  See what you can do <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <TicketSearchLink className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-100/80 px-5 font-semibold transition-colors hover:border-primary/40 hover:bg-base-100 sm:w-fit">
                  Find a journey
                </TicketSearchLink>
              </div>
            </div>

            <figure data-motion-parallax className="relative isolate min-h-72 overflow-hidden rounded-4xl border border-base-300 shadow-2xl shadow-primary/10 sm:min-h-100">
              <Image
                src={aboutBusImage}
                alt="Passenger coach travelling along a city road"
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-white/75">A better way forward</p>
                  <p className="mt-2 text-2xl font-black sm:text-3xl">Travel, with clarity.</p>
                </div>
                <span className="hidden rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-md sm:inline-flex"><TicketCheck size={22} /></span>
              </div>
            </figure>
          </div>
        </section>


        <section className="relative overflow-hidden px-5 py-20 sm:px-7 md:py-28 lg:px-10">
          <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">

            {/* Left: Bus Image Showcase */}
            <div data-motion-reveal className="group relative">
              <div className="relative overflow-hidden rounded-4xl border border-base-content/10 bg-base-200 p-2 shadow-2xl shadow-base-content/10">
                <div className="relative min-h-110 overflow-hidden rounded-2xl sm:min-h-135">

                  <Image
                    src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=85"
                    alt="Modern passenger bus traveling on a scenic road"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    width={1200}
                    height={800}
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10" />

                  {/* Top badge */}
                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2.5 text-xs font-bold text-white shadow-lg backdrop-blur-xl sm:left-7 sm:top-7">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </span>
                    YOUR JOURNEY STARTS HERE
                  </div>

                  {/* Floating booking card */}
                  <div className="absolute right-4 top-20 max-w-52.5 rounded-2xl border border-white/20 bg-white/90 p-4 text-gray-900 shadow-2xl backdrop-blur-xl transition-transform duration-500 group-hover:-translate-y-1 sm:right-7 sm:top-24">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-gray-500">TRAVEL MADE EASY</span>
                      <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-600">
                        <TicketCheck size={16} />
                      </span>
                    </div>
                    <p className="mt-3 text-lg font-black">Book & Go!</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Find your route, choose your seat and get your ticket.
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                      <ShieldCheck size={14} />
                      Simple & Secure
                    </div>
                  </div>

                  {/* Bottom image content */}
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-lg">
                      <Sparkles size={14} />
                      Discover better journeys
                    </span>

                    <h3 className="mt-5 max-w-md text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                      Every journey deserves a better beginning.
                    </h3>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-white/75 sm:text-base">
                      Your next destination is closer than you think. Travel smarter with TicketFlow.
                    </p>

                    <div className="mt-7 flex flex-wrap gap-5 border-t border-white/20 pt-5">
                      <div>
                        <p className="text-2xl font-black">Easy</p>
                        <p className="mt-1 text-xs text-white/65">Booking experience</p>
                      </div>
                      <div className="h-10 w-px bg-white/20" />
                      <div>
                        <p className="text-2xl font-black">Secure</p>
                        <p className="mt-1 text-xs text-white/65">Ticket management</p>
                      </div>
                      <div className="h-10 w-px bg-white/20" />
                      <div>
                        <p className="text-2xl font-black">Smart</p>
                        <p className="mt-1 text-xs text-white/65">Journey planning</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative background */}
              <div className="absolute -bottom-4 -left-4 -z-10 h-32 w-32 rounded-4xl border-2 border-dashed border-primary/25" />
              <div className="absolute -right-3 -top-3 -z-10 h-24 w-24 rounded-full bg-secondary/15 blur-2xl" />
            </div>

            {/* Right: About TicketFlow */}
            <div data-motion-reveal className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                <Sparkles size={15} />
                Why TicketFlow
              </div>

              <h2 className="mt-6 text-3xl font-black leading-[1.15] tracking-tight text-base-content sm:text-4xl lg:text-5xl">
                Travel planning should feel
                <span className="mt-2 block bg-linear-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  simple, smart & effortless.
                </span>
              </h2>

              <p className="mt-6 text-base leading-8 text-base-content/65 sm:text-lg">
                Finding the right trip shouldn&apos;t mean juggling multiple platforms,
                confusing schedules, and complicated booking processes.
                TicketFlow brings everything together in one convenient place.
              </p>

              <p className="mt-4 text-sm leading-7 text-base-content/60 sm:text-base sm:leading-8">
                From exploring available routes to managing your tickets,
                we focus on making every step straightforward, reliable,
                and convenient — giving you more confidence before every journey.
              </p>

              {/* Feature list */}
              <div className="mt-9 grid gap-4 sm:grid-cols-2">

                <div className="group flex gap-4 rounded-2xl border border-base-content/10 bg-base-100 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-content">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content">Easy Route Search</h3>
                    <p className="mt-1 text-xs leading-5 text-base-content/55">
                      Explore destinations and available journeys.
                    </p>
                  </div>
                </div>

                <div className="group flex gap-4 rounded-2xl border border-base-content/10 bg-base-100 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-success/10 text-success transition-colors group-hover:bg-success group-hover:text-success-content">
                    <TicketCheck size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content">Smart Ticketing</h3>
                    <p className="mt-1 text-xs leading-5 text-base-content/55">
                      Keep your booking details organized.
                    </p>
                  </div>
                </div>

                <div className="group flex gap-4 rounded-2xl border border-base-content/10 bg-base-100 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-info/10 text-info transition-colors group-hover:bg-info group-hover:text-info-content">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content">Secure Experience</h3>
                    <p className="mt-1 text-xs leading-5 text-base-content/55">
                      A convenient and secure booking flow.
                    </p>
                  </div>
                </div>

                <div className="group flex gap-4 rounded-2xl border border-base-content/10 bg-base-100 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary/10 text-secondary transition-colors group-hover:bg-secondary group-hover:text-secondary-content">
                    <Headphones size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content">Travel Support</h3>
                    <p className="mt-1 text-xs leading-5 text-base-content/55">
                      Helpful access to your travel information.
                    </p>
                  </div>
                </div>

              </div>

              {/* Bottom trust message */}
              <div className="mt-8 flex items-center gap-3 border-t border-base-content/10 pt-6">
                <div className="flex -space-x-2">
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-base-100 bg-primary text-white">
                    <BusFront size={16} />
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-base-100 bg-secondary text-white">
                    <ShieldCheck size={16} />
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-base-100 bg-success text-white">
                    <TicketCheck size={16} />
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-base-content">Your journey, your way.</p>
                  <p className="text-xs text-base-content/50">A better way to plan your next trip.</p>
                </div>
              </div>
            </div>
          </div>
        </section>


        <section className="relative overflow-hidden px-5 py-20 sm:px-7 md:py-28 lg:px-10">

          {/* Theme-aware background */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-50 via-white to-cyan-50 dark:from-[#050b18] dark:via-[#081426] dark:to-[#061b2a]" />

          {/* Background glow */}
          <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-blue-400/15 blur-[110px] dark:bg-blue-700/15" />
          <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-cyan-400/15 blur-[110px] dark:bg-cyan-800/20" />

          <div
            data-motion-reveal
            className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl border border-blue-200/70 bg-linear-to-br from-white via-blue-50 to-cyan-100 px-6 py-14 shadow-xl shadow-blue-900/5 dark:border-slate-700/70 dark:bg-linear-to-br dark:from-[#0c1729] dark:via-[#10243c] dark:to-[#082c3b] dark:shadow-2xl dark:shadow-black/30 sm:px-12 sm:py-20 lg:px-16"
          >
            {/* Decorative elements */}
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-blue-400/20 dark:border-blue-400/10" />
            <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full border border-cyan-400/25 dark:border-cyan-400/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/10" />

            <div className="relative mx-auto max-w-3xl text-center">

              {/* Icon */}
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/25 transition-transform duration-500 hover:rotate-6 hover:scale-105">
                <BusFront size={29} />
              </div>

              {/* Badge */}
              <div className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
                <Sparkles size={14} />
                Your next adventure awaits
              </div>

              {/* Heading */}
              <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
                Ready to plan your
                <span className="mt-2 block bg-linear-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-400 dark:to-cyan-300">
                  next journey?
                </span>
              </h2>

              {/* Description */}
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300/70 sm:text-base sm:leading-8">
                Your next destination is just a few clicks away.
                Discover available routes, explore travel options,
                and make your next booking with TicketFlow.
              </p>

              {/* Button */}
              <div className="mt-9 flex justify-center">
                <TicketSearchLink className="group relative inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-linear-to-r from-blue-600 via-blue-500 to-cyan-500 px-8 font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/25 active:translate-y-0 sm:w-auto">
                  <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative">Search journeys</span>
                  <ArrowRight size={18} className="relative transition-transform duration-300 group-hover:translate-x-1.5" />
                </TicketSearchLink>
              </div>

              {/* Trust indicators */}
              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={15} className="text-emerald-500" />
                  Secure booking
                </span>
                <span className="inline-flex items-center gap-2">
                  <TicketCheck size={15} className="text-blue-500 dark:text-blue-400" />
                  Easy ticket access
                </span>
                <span className="inline-flex items-center gap-2">
                  <Zap size={15} className="text-cyan-500 dark:text-cyan-400" />
                  Simple experience
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
