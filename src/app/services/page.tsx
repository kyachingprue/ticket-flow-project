import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BusFront,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  MapPinned,
  Search,
  ShieldCheck,
  TicketCheck
} from "lucide-react";
import serviceBusImage from "@/assets/bus-7.jpg";
import { Navbar } from "@/components/navbar";
import { ScrollMotion } from "@/components/scroll-motion";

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
              <Link href="/search" className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-5 font-bold text-primary-content shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl">
                Explore available trips <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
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
                  <Link href={href} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl px-3 font-bold text-primary transition-colors hover:bg-primary/10">
                    {action} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </Link>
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

        <section className="px-5 py-16 sm:px-7 md:py-20 lg:px-10">
          <div data-motion-reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-4xl bg-linear-to-br from-primary via-primary to-secondary px-6 py-10 text-primary-content shadow-2xl shadow-primary/20 sm:px-10 md:flex-row md:items-center md:px-12 md:py-12">
            <div>
              <p className="font-bold uppercase tracking-[.2em] opacity-80">Ready to get moving?</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Find your next journey.</h2>
              <p className="mt-3 max-w-xl leading-7 opacity-80">Search a route and explore the schedules available for your travel date.</p>
            </div>
            <Link href="/search" className="group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-base-100 px-5 font-bold text-primary shadow-lg transition hover:-translate-y-0.5 hover:bg-base-200 sm:w-auto">
              Search buses <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
