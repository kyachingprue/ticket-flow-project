import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BusFront,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  TicketCheck
} from "lucide-react";
import aboutBusImage from "@/assets/bus-1.jpg";
import { Navbar } from "@/components/navbar";
import { ScrollMotion } from "@/components/scroll-motion";

export const metadata: Metadata = {
  title: "About TicketFlow",
  description: "Learn how TicketFlow makes bus journeys easier to discover, book, and manage."
};

const principles = [
  {
    icon: Compass,
    title: "Make travel easier to plan",
    description: "Bring route search and journey details together in a clear, straightforward experience."
  },
  {
    icon: ShieldCheck,
    title: "Keep the details clear",
    description: "Help passengers understand their booking information before they set off."
  },
  {
    icon: HeartHandshake,
    title: "Build for the whole journey",
    description: "Create a platform that supports passengers as they plan, book, and manage a trip."
  }
];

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
                <Link href="/search" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-100/80 px-5 font-semibold transition-colors hover:border-primary/40 hover:bg-base-100 sm:w-fit">
                  Find a journey
                </Link>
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

        <section className="px-5 py-16 sm:px-7 md:py-20 lg:px-10">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
            <div data-motion-reveal className="rounded-4xl bg-linear-to-br from-primary via-primary to-secondary p-7 text-primary-content shadow-xl shadow-primary/15 sm:p-10">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Sparkles size={25} /></span>
              <p className="mt-12 text-xs font-bold uppercase tracking-[.2em] opacity-75">Our purpose</p>
              <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Make the next trip feel easier before it begins.</h2>
            </div>
            <div data-motion-reveal className="self-center">
              <p className="font-bold uppercase tracking-[.2em] text-primary">Why TicketFlow</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Travel planning should feel straightforward.</h2>
              <p className="mt-5 leading-7 text-base-content/65 sm:text-lg sm:leading-8">
                Finding a trip can mean juggling routes, schedules, and booking details. TicketFlow brings those essentials into one helpful flow so you can compare journeys and make a choice with confidence.
              </p>
              <p className="mt-4 leading-7 text-base-content/65 sm:leading-8">
                We focus on useful information, clear steps, and easy access to your ticket details—so planning feels less complicated from the first search onward.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-base-200 px-4 py-2 text-sm font-semibold"><MapPin size={15} className="text-primary" /> Clear routes</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-base-200 px-4 py-2 text-sm font-semibold"><TicketCheck size={15} className="text-success" /> Handy tickets</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-base-200 px-5 py-16 sm:px-7 md:py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div data-motion-reveal className="max-w-2xl">
              <p className="font-bold uppercase tracking-[.2em] text-primary">What guides us</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Designed around the journey.</h2>
              <p className="mt-4 leading-7 text-base-content/60">A useful travel experience starts with the small details being easy to understand.</p>
            </div>
            <div className="mt-9 grid gap-5 md:grid-cols-3">
              {principles.map(({ icon: Icon, title, description }, index) => (
                <article key={title} data-motion-reveal className="group rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110"><Icon size={23} /></span>
                    <span className="text-xs font-bold tracking-[.18em] text-base-content/40">0{index + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7 text-base-content/60">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 text-center sm:px-7 md:py-20 lg:px-10">
          <div data-motion-reveal className="mx-auto max-w-3xl">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><BusFront size={25} /></span>
            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Ready to plan your next trip?</h2>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-base-content/60">Start with your route and explore the journeys available on TicketFlow.</p>
            <Link href="/search" className="group mt-6 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-5 font-bold text-primary-content shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl">
              Search journeys <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
