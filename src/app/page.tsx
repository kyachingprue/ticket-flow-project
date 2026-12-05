import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  BusFront,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
  TicketCheck,
  Armchair,
  Wallet,
  Route
} from "lucide-react";
import { auth } from "@/auth";
import bus1 from "@/assets/bus-1.jpg";
import bus6 from "@/assets/bus-6.jpg";
import bus7 from "@/assets/bus-7.jpg";
// import { GsapScroll } from "@/components/gsap-scroll";
// import { HeroSearch } from "@/components/hero-search";
import { Navbar } from "@/components/navbar";
import { GsapScroll } from "@/components/gsap-scroll";
import { HeroSearch } from "@/components/hero-search";
import { BusOperatorsMarquee } from "@/components/BusOperatorsMarquee";

const benefits = [
  {
    icon: BadgeCheck,
    title: "Know what you're booking",
    description: "See the operator, route, schedule, and fare together before you choose a trip."
  },
  {
    icon: ShieldCheck,
    title: "A simpler booking flow",
    description: "Pick your seats, enter your details, and complete payment through secure checkout."
  },
  {
    icon: TicketCheck,
    title: "Your ticket, ready to go",
    description: "Keep booking details close in your account, ready whenever you need them."
  },
  {
    icon: Armchair,
    title: "Choose your own seat",
    description: "View the seat layout and reserve exactly where you want to sit."
  },
  {
    icon: Wallet,
    title: "Clear fares",
    description: "Compare fares across operators side by side with no surprises at checkout."
  },
  {
    icon: Clock3,
    title: "Plan around your time",
    description: "Browse departure times and find a schedule that fits your day."
  }
];

const bookingSteps = [
  { number: "01", title: "Choose your route", description: "Tell us where your journey begins and where you want to go." },
  { number: "02", title: "Compare your options", description: "Explore operators, departure times, fares, and available seats." },
  { number: "03", title: "Book and travel", description: "Reserve your seats and keep your digital ticket in one place." }
];

const popularRoutes = [
  { from: "Dhaka", to: "Chattogram", image: bus6 },
  { from: "Dhaka", to: "Cox's Bazar", image: bus1 },
  { from: "Dhaka", to: "Sylhet", image: bus7 },
  { from: "Dhaka", to: "Rajshahi", image: bus6 }
];

const stats = [
  { value: 6, suffix: "", label: "Cities to explore", icon: MapPin },
  { value: 24, suffix: "/7", label: "Online booking", icon: Clock3 },
  { value: 3, suffix: "", label: "Simple booking steps", icon: TicketCheck }
];

export default async function Home() {
  const session = await auth();
  const ticketsHref = session?.user
    ? "/dashboard/tickets"
    : "/login?callbackUrl=%2Fdashboard%2Ftickets";

  return (
    <>
      <Navbar />
      <GsapScroll />
      <main className="overflow-x-clip">
        {/* ============ HERO ============ */}
        <section data-hero className="relative isolate flex min-h-svh flex-col overflow-hidden bg-neutral">
          {/* Background image */}
          <div className="absolute inset-x-0 -top-10 -bottom-10 -z-20" data-hero-bg>
            <Image
              src={bus1}
              alt="Passenger coach travelling along a highway at sunset"
              fill
              priority
              sizes="100vw"
              className="scale-105 object-cover blur-[3px]"
            />
          </div>
          {/* Overlays: readable text in both light and dark themes */}
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-slate-950/70 via-slate-950/45 to-slate-950/85" />

          {/* Centered content */}
          <div
            data-hero-content
            className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-10 pt-28 text-center text-white sm:px-7 sm:pt-32"
          >
            <span
              data-hero-item
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] backdrop-blur-md"
            >
              <Sparkles size={15} /> A better way to travel
            </span>
            <h1
              data-hero-item
              className="mt-6 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            >
              Your next journey,
              <span className="mt-2 block text-sky-300">
                beautifully booked.
              </span>
            </h1>
            <p data-hero-item className="mt-6 max-w-2xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              Find a bus for the journey ahead. Compare trip details, choose your seat, and keep your booking close.
            </p>
            <div data-hero-item className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                href={ticketsHref}
                className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-sky-600 to-cyan-900 px-7 text-base font-bold text-white shadow-lg shadow-sky-500/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
              >
                <Ticket size={19} />
                Find your Tickets
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-7 font-semibold backdrop-blur-md transition-colors hover:bg-white/20 sm:w-auto"
              >
                Explore services
              </Link>
            </div>
            <div data-hero-item className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-white/80">
              <span className="flex items-center gap-2"><Check className="text-success" size={17} /> Clear trip details</span>
              <span className="flex items-center gap-2"><Check className="text-success" size={17} /> Secure online checkout</span>
            </div>
          </div>

          {/* Horizontal ticket search */}
          <div data-hero-search className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-10 sm:px-7 lg:px-10">
            <HeroSearch />
            <a
              href="#how-it-works"
              className="mx-auto mt-6 flex w-fit items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white"
            >
              Discover a simpler way to travel <ArrowDown size={15} className="animate-bounce" />
            </a>
          </div>
        </section>

        {/* ============ STATS STRIP ============ */}
        <section className="relative isolate overflow-hidden bg-slate-950 px-5 py-8 text-white sm:px-7 lg:px-10">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-primary/30 via-slate-950 to-secondary/25" />
          <div data-stagger className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-3">
            {stats.map(({ icon: Icon, ...stat }) => (
              <div key={stat.label} className="flex items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-5 backdrop-blur-sm sm:justify-start sm:px-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-primary-content">
                  <Icon size={22} />
                </span>
                <div>
                  <p className="text-3xl font-black tracking-tight sm:text-4xl">
                    <span data-count={stat.value} data-suffix={stat.suffix}>0{stat.suffix}</span>
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-white/65">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --->> GSAP Animation <<--- */}
        <BusOperatorsMarquee />

        {/* ============ POPULAR ROUTES ============ */}
        <section className="relative overflow-hidden bg-base-100 px-5 py-16 sm:px-7 md:py-24 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between" data-reveal>
              <div className="max-w-2xl">
                <p className="font-bold uppercase tracking-[.2em] text-primary">Popular routes</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">A new view is just a ticket away.</h2>
                <p className="mt-4 leading-7 text-base-content/60">Choose a destination to explore available buses and schedules.</p>
              </div>
              <Link href="/search" className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border text-white border-base-300 bg-linear-to-r from-sky-500 to-cyan-700 px-4 font-semibold transition hover:border-primary/40">
                Browse all routes <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popularRoutes.map((r) => (
                <Link
                  key={r.to}
                  href={`/search?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}`}
                  className="group relative isolate block aspect-4/3 overflow-hidden rounded-3xl border border-base-300 bg-slate-900 shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/15"
                >
                  <Image
                    src={r.image}
                    alt={`Bus travelling from ${r.from} to ${r.to}`}
                    fill
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                    className="z-0 object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 z-0 bg-linear-to-t from-slate-950/90 via-slate-950/15 to-slate-950/5" />
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.16em] text-white/75">
                      <MapPin size={14} /> Departing from {r.from}
                    </p>
                    <div className="mt-1 flex items-end justify-between gap-2">
                      <p className="text-2xl font-black sm:text-3xl">{r.to}</p>
                      <span className="mb-1 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-primary">
                        <ArrowRight size={18} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ============ BENEFITS ============ */}
        <section className="relative overflow-hidden bg-base-200 px-5 py-16 sm:px-7 md:py-24 lg:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto mb-12 max-w-3xl text-center" data-reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-base-100 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-primary">
                <Sparkles size={14} /> Made for the way you travel
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">The little details make a better journey.</h2>
              <p className="mx-auto mt-4 max-w-2xl leading-7 text-base-content/65">Everything you need to choose confidently, book securely, and keep your trip close.</p>
            </div>
            <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map(({ icon: Icon, title, description }, index) => (
                <article
                  key={title}
                  className="group relative overflow-hidden rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-content">
                      <Icon size={22} />
                    </span>
                    <span className="text-sm font-black tracking-[.16em] text-base-content/25">0{index + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold tracking-tight">{title}</h3>
                  <p className="mt-2 leading-7 text-base-content/60">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============ FEATURE IMAGE ============ */}
        <section className="overflow-hidden bg-linear-to-br from-primary/10 via-base-100 to-secondary/10 px-5 py-16 sm:px-7 md:py-24 lg:px-10">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
            <div data-reveal>
              <p className="font-bold uppercase tracking-[.2em] text-primary">Your journey, in one place</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Less planning stress. More looking forward.</h2>
              <p className="mt-5 max-w-xl leading-7 text-base-content/65">
                Compare your options, select your seat, and keep your booking details together from checkout to boarding.
              </p>
              <div className="mt-7 space-y-3">
                {[
                  "See schedules, operators, and fares together",
                  "Choose available seats before checkout",
                  "Find your booking later in your dashboard"
                ].map((item) => (
                  <p key={item} className="flex items-start gap-3 text-sm font-semibold text-base-content/75">
                    <Check size={17} className="mt-0.5 shrink-0 text-success" /> {item}
                  </p>
                ))}
              </div>
              <Link
                href={ticketsHref}
                className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-5 font-bold text-primary-content shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Explore available tickets <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div data-reveal className="relative">
              <div data-float className="absolute -left-4 top-8 z-10 hidden items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 shadow-xl sm:flex">
                <span className="rounded-xl bg-success/10 p-2 text-success"><TicketCheck size={19} /></span>
                <span>
                  <span className="block text-xs text-base-content/50">Booking status</span>
                  <span className="block text-sm font-bold">Ticket details, together</span>
                </span>
              </div>
              <figure className="relative isolate min-h-80 overflow-hidden rounded-4xl border border-base-300 shadow-2xl shadow-primary/15 sm:min-h-120">
                <div data-parallax className="absolute inset-x-0 top-[-10%] bottom-[-10%]">
                  <Image
                    src={bus6}
                    alt="Passenger coach travelling along a highway"
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 text-white sm:flex-row sm:items-end sm:justify-between sm:p-7">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[.2em] text-white/75">Make room for the journey</p>
                    <p className="mt-2 text-2xl font-black sm:text-3xl">Your next trip starts here.</p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur-md">
                    <BusFront size={15} /> Travel, made simpler
                  </span>
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* ============ HOW IT WORKS ============ */}
        <section id="how-it-works" className="relative overflow-hidden bg-slate-950 px-5 py-16 text-white sm:px-7 md:py-24 lg:px-10">
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/20 via-transparent to-secondary/20" />
          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto mb-12 max-w-2xl text-center" data-reveal>
              <p className="font-bold uppercase tracking-[.2em] text-primary-content/75">How it works</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Three easy steps to your next trip.</h2>
              <p className="mt-4 leading-7 text-white/65">Go from choosing a route to having your ticket ready in just a few steps.</p>
            </div>
            <div data-stagger className="grid gap-4 md:grid-cols-3">
              {bookingSteps.map(({ number, title, description }) => (
                <article
                  key={number}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition hover:-translate-y-1 hover:border-white/25 hover:bg-white/10 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-content font-black">{number}</span>
                    <ArrowRight size={19} className="text-white/35" />
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/60">{description}</p>
                </article>
              ))}
            </div>
            <div className="mt-10 text-center" data-reveal>
              <Link href={ticketsHref} className="group inline-flex min-h-12 items-center gap-3 rounded-xl text-white bg-linear-to-r from-sky-700 to-cyan-900 px-5 font-bold  shadow-lg transition hover:-translate-y-0.5 hover:bg-base-200">
                <Ticket size={17} /> Find your Tickets <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* ============ CTA ============ */}
        {/*
  Icons needed (merge with your existing lucide-react import):
  import { ArrowRight, BusFront, Clock3, MapPin, Route, Sparkles, Ticket } from "lucide-react";
*/}
        <section className="px-5 py-16 sm:px-7 md:py-24 lg:px-10">
          <div
            data-reveal
            className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-4xl text-white shadow-2xl shadow-primary/25 ring-1 ring-white/15"
          >
            {/* Background */}
            <Image src={bus7} alt="" fill sizes="100vw" className="-z-30 object-cover" />
            <div className="absolute inset-0 -z-20 bg-linear-to-br from-slate-950/95 via-primary/50 to-blue-900/60" />
            <div className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-sky-400/30 blur-3xl" />
            <div className="absolute -bottom-32 right-10 -z-10 size-96 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-14 md:px-14 lg:grid-cols-[1.2fr_.8fr] lg:py-16">
              {/* ---------- Left content ---------- */}
              <div>
                {/* Company badge */}
                <div className="flex items-center gap-3">
                  <span className="relative grid size-14 place-items-center rounded-2xl bg-white text-sky-800 shadow-lg">
                    <BusFront size={30} strokeWidth={2.2} />
                    <span className="absolute -bottom-1 left-1/2 h-1.5 w-8 -translate-x-1/2 rounded-full bg-amber-400" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-lg font-black tracking-tight">Your Bus Co.</span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[.25em] text-white/70">
                      Travel together
                    </span>
                  </span>
                </div>

                <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] backdrop-blur-md">
                  <Sparkles size={14} className="text-amber-300" /> Your next trip is closer
                </p>

                <h2 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
                  Ready when{" "}
                  <span className="bg-linear-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
                    you are.
                  </span>
                </h2>

                <p className="mt-5 max-w-xl leading-7 text-white/85">
                  Explore available tickets and find the journey that fits your plans.
                </p>

                {/* Feature chips */}
                <ul className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
                  {[
                    { icon: Route, label: "Explore routes" },
                    { icon: Clock3, label: "Check timings" },
                    { icon: Ticket, label: "Pick your ticket" },
                  ].map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md"
                    >
                      <Icon size={16} className="text-cyan-200" /> {label}
                    </li>
                  ))}
                </ul>

                <Link
                  href={ticketsHref}
                  className="group mt-8 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-white px-7 font-bold text-slate-900 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
                >
                  <Ticket size={19} /> Find your Tickets
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* ---------- Right: boarding pass (decorative) ---------- */}
              <div aria-hidden="true" className="mx-auto w-full max-w-sm">
                <div className="rotate-2 text-slate-900 drop-shadow-2xl transition duration-500 hover:rotate-0">
                  {/* Ticket top */}
                  <div
                    className="rounded-t-3xl bg-white p-6"
                    style={{
                      maskImage:
                        "radial-gradient(circle at 0 100%, transparent 14px, black 14.5px), radial-gradient(circle at 100% 100%, transparent 14px, black 14.5px)",
                      maskComposite: "intersect",
                      WebkitMaskComposite: "source-in",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-black">
                        <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-sky-600 to-cyan-900 text-white">
                          <BusFront size={20} />
                        </span>
                        Your Bus Co.
                      </span>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-800">
                        Bus Pass
                      </span>
                    </div>

                    <div className="mt-7 flex items-center gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">From</p>
                        <p className="text-lg font-black">Your city</p>
                      </div>
                      <div className="relative flex flex-1 items-center justify-center">
                        <span className="absolute inset-x-0 border-t-2 border-dashed border-slate-300" />
                        <span className="relative rounded-full bg-sky-50 p-2 text-sky-700 ring-1 ring-sky-200">
                          <BusFront size={18} />
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">To</p>
                        <p className="text-lg font-black">Anywhere</p>
                      </div>
                    </div>
                  </div>

                  {/* Ticket bottom */}
                  <div
                    className="rounded-b-3xl bg-white px-6 pb-6"
                    style={{
                      maskImage:
                        "radial-gradient(circle at 0 0, transparent 14px, black 14.5px), radial-gradient(circle at 100% 0, transparent 14px, black 14.5px)",
                      maskComposite: "intersect",
                      WebkitMaskComposite: "source-in",
                    }}
                  >
                    <div className="mx-3 border-t-2 border-dashed border-slate-200" />
                    <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <MapPin size={16} className="text-sky-700" /> Your journey starts here
                    </div>
                    {/* Barcode */}
                    <div className="mt-5 h-12 w-full bg-[repeating-linear-gradient(90deg,#0f172a_0_2px,transparent_2px_5px,#0f172a_5px_9px,transparent_9px_11px,#0f172a_11px_12px,transparent_12px_16px)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
