
"use client";

import { useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  ArrowRight,
  ArrowUpRight,
  BusFront,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Headphones,
  LifeBuoy,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  TicketCheck,
  UserRound,
  Wallet,
  Zap,
} from "lucide-react";

import { Navbar } from "@/components/navbar";
import { TicketSearchLink } from "@/components/ticket-search-link";
import Image from "next/image";

const contactOptions = [
  {
    icon: UserRound,
    number: "01",
    title: "Account & Booking Help",
    description:
      "Need assistance with your account, booking history, ticket details or profile? Find everything in your personal dashboard.",
    label: "Visit dashboard",
    href: "/dashboard",
    color: "blue",
  },
  {
    icon: Search,
    number: "02",
    title: "Find Your Journey",
    description:
      "Looking for your next destination? Explore available routes, compare bus schedules and discover suitable journeys.",
    label: "Search journeys",
    href: "/search",
    color: "cyan",
  },
  {
    icon: BusFront,
    number: "03",
    title: "Bus Operator Services",
    description:
      "Explore the tools and services available for bus operators to manage routes, schedules and ticket bookings.",
    label: "Explore services",
    href: "/services",
    color: "indigo",
  },
];

const faqs = [
  {
    question: "How can I search for available bus tickets?",
    answer:
      "Visit the journey search page and select your departure city, destination and preferred travel date. You can then explore the available journeys provided by TicketFlow.",
  },
  {
    question: "Where can I find my booking details?",
    answer:
      "Sign in to your TicketFlow account and visit your dashboard. Your booking information and available ticket details can be accessed there.",
  },
  {
    question: "Can I manage my bus ticket after booking?",
    answer:
      "Available booking management options depend on the ticket and operator policies. Review your booking details or contact the relevant bus operator for assistance.",
  },
  {
    question: "How can bus operators work with TicketFlow?",
    answer:
      "Visit the operator services page to explore the available platform features and operator-related information.",
  },
  {
    question: "What should I do if I cannot access my account?",
    answer:
      "Check your sign-in information and use the available account recovery options. If you still have difficulty, review the account assistance options.",
  },
];

export function ContactPageContent() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return;

      gsap.fromTo(
        "[data-contact-hero]",
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: "power3.out",
        }
      );

      gsap.utils.toArray<HTMLElement>("[data-contact-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          {
            opacity: 0,
            y: 45,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      gsap.fromTo(
        "[data-contact-stagger] > *",
        {
          opacity: 0,
          y: 30,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-contact-stagger]",
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    });

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="overflow-hidden bg-white text-slate-900 dark:bg-[#070e1b] dark:text-white">

        {/* =========================================
            HERO SECTION
        ========================================= */}

        <section className="relative isolate overflow-hidden">

          {/* Background */}
          <div className="absolute inset-0 -z-10 bg-linear-to-br from-blue-50 via-white to-cyan-50 dark:from-[#070e1b] dark:via-[#0b1930] dark:to-[#082a3b]" />

          <div className="pointer-events-none absolute -left-32 top-10 -z-10 h-80 w-80 rounded-full bg-blue-400/15 blur-[110px] dark:bg-blue-700/15" />
          <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-80 w-80 rounded-full bg-cyan-400/15 blur-[110px] dark:bg-cyan-700/15" />

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-7 md:py-28 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-10">

            {/* Hero content */}
            <div className="relative z-10">

              <div
                data-contact-hero
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-100/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.17em] text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300"
              >
                <CircleHelp size={15} />
                We&rsquo;re here to help
              </div>

              <h1
                data-contact-hero
                className="mt-7 max-w-2xl text-4xl font-black leading-[1.12] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl"
              >
                Let&lsquo;s make your
                <span className="mt-2 block bg-linear-to-r from-blue-600 via-sky-500 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-400 dark:to-cyan-300">
                  journey easier.
                </span>
              </h1>

              <p
                data-contact-hero
                className="mt-6 max-w-xl text-sm leading-8 text-slate-600 dark:text-slate-300/70 sm:text-base"
              >
                Whether you need help with a booking, want to explore
                available journeys or have questions about TicketFlow,
                find the right information and get started here.
              </p>

              {/* Hero actions */}
              <div
                data-contact-hero
                className="mt-9 flex flex-col gap-3 sm:flex-row"
              >
                <TicketSearchLink className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-6 font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20">
                  Explore journeys
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </TicketSearchLink>

                <Link
                  href="/login"
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/80 px-6 font-bold text-blue-700 transition-all duration-300 hover:border-blue-400 hover:bg-blue-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-cyan-400/40 dark:hover:bg-cyan-400/5"
                >
                  <UserRound size={17} />
                  My account
                </Link>
              </div>

              {/* Trust points */}
              <div
                data-contact-hero
                className="mt-10 flex flex-wrap gap-x-6 gap-y-3"
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  Secure booking
                </span>

                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <TicketCheck size={16} className="text-blue-500 dark:text-blue-400" />
                  Easy ticket access
                </span>
              </div>
            </div>

            {/* Hero image */}
            <div data-contact-hero className="relative mx-auto w-full max-w-lg">

              <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />

              <div className="relative overflow-hidden rounded-4xl border border-white/70 bg-white p-2 shadow-2xl shadow-blue-900/10 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/30">

                <div className="relative min-h-100 overflow-hidden rounded-3xl sm:min-h-120">

                  <Image
                    src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=85"
                    alt="Passenger bus ready for a journey"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                    width={1200}
                    height={800}
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                  {/* Floating card */}
                  <div className="absolute right-4 top-5 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/90 p-3.5 text-slate-900 shadow-xl backdrop-blur-xl sm:right-6 sm:top-6">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
                      <Headphones size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-black">Travel assistance</p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Find the right help
                      </p>
                    </div>
                  </div>

                  {/* Image bottom content */}
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">

                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl">
                      <Sparkles size={14} />
                      Your journey matters
                    </div>

                    <h2 className="mt-5 text-3xl font-black leading-tight text-white sm:text-4xl">
                      Every trip deserves a smooth beginning.
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-white/70">
                      Discover journeys, manage bookings and travel
                      with more confidence.
                    </p>

                    <div className="mt-6 flex items-center gap-3 border-t border-white/20 pt-5">
                      <div className="grid h-10 w-10 place-items-center rounded-full bg-linear-to-br from-blue-500 to-cyan-400 text-white">
                        <BusFront size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          Welcome to TicketFlow
                        </p>
                        <p className="text-xs text-white/60">
                          Your travel companion
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <div className="absolute -bottom-5 -left-5 -z-10 h-32 w-32 rounded-full bg-blue-500/15 blur-3xl" />
            </div>

          </div>
        </section>

        {/* =========================================
            CONTACT OPTIONS
        ========================================= */}

        <section className="relative px-5 py-20 sm:px-7 md:py-28 lg:px-10">

          <div className="mx-auto max-w-7xl">

            <div data-contact-reveal className="mx-auto mb-12 max-w-2xl text-center">

              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
                <MessageCircle size={14} />
                How can we assist?
              </span>

              <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Find the help you
                <span className="text-blue-600 dark:text-cyan-400"> need.</span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400 sm:text-base">
                Choose the support category that best matches your
                question and find the right place to get started.
              </p>
            </div>

            <div
              data-contact-stagger
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {contactOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <article
                    key={option.number}
                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 dark:border-white/10 dark:bg-[#0d192b] dark:hover:border-cyan-400/30 dark:hover:shadow-cyan-500/5 sm:p-8"
                  >
                    {/* Top accent */}
                    <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-blue-600 to-cyan-400 transition-transform duration-500 group-hover:scale-x-100" />

                    <div className="flex items-center justify-between">
                      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-300 group-hover:bg-linear-to-br group-hover:from-blue-600 group-hover:to-cyan-500 group-hover:text-white dark:bg-blue-500/10 dark:text-cyan-400 dark:group-hover:text-white">
                        <Icon size={25} />
                      </div>

                      <span className="text-sm font-black text-slate-300 dark:text-slate-700">
                        {option.number}
                      </span>
                    </div>

                    <h3 className="mt-7 text-xl font-black text-slate-900 dark:text-white">
                      {option.title}
                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-7 text-slate-500 dark:text-slate-400">
                      {option.description}
                    </p>

                    {option.href === "/search" ? (
                      <TicketSearchLink className="group/link mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-blue-600 transition-colors hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-blue-300">
                        {option.label}
                        <ArrowUpRight
                          size={17}
                          className="transition-transform group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                        />
                      </TicketSearchLink>
                    ) : (
                      <Link
                        href={option.href}
                        className="group/link mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-blue-600 transition-colors hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-blue-300"
                      >
                        {option.label}
                        <ArrowUpRight
                          size={17}
                          className="transition-transform group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                        />
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================================
            BOOKING ASSISTANCE
        ========================================= */}

        <section className="relative overflow-hidden px-5 py-12 sm:px-7 lg:px-10">

          <div
            data-contact-reveal
            className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl border border-blue-200/70 bg-linear-to-br from-blue-50 via-white to-cyan-100 p-7 shadow-xl shadow-blue-900/5 dark:border-slate-700/70 dark:from-[#0c192d] dark:via-[#10243b] dark:to-[#082c3a] dark:shadow-black/20 sm:p-10 lg:p-14"
          >

            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-blue-400/15 dark:border-cyan-400/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">

              <div className="max-w-2xl">

                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
                  <TicketCheck size={15} />
                  Booking assistance
                </div>

                <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Need help with an
                  <span className="block bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
                    existing booking?
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                  Access your account to review your booking history,
                  travel information and available ticket management
                  options. Keep your booking reference handy when
                  contacting your bus operator.
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">

                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <CalendarDays size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">
                        Travel details
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Review your journey
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
                      <Wallet size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">
                        Ticket information
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Check booking details
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              <div className="relative flex flex-col gap-3 sm:flex-row lg:flex-col">

                <Link
                  href="/login"
                  className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-6 font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20"
                >
                  <UserRound size={19} />
                  Sign in to account
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>

                <TicketSearchLink className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl border border-blue-200 bg-white/80 px-6 font-bold text-blue-700 transition-all hover:border-cyan-400 hover:bg-cyan-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-cyan-400/40 dark:hover:bg-cyan-400/5">
                  <Search size={18} />
                  Find another trip
                </TicketSearchLink>

              </div>

            </div>
          </div>
        </section>

        {/* =========================================
            HOW TO GET HELP
        ========================================= */}

        <section className="px-5 py-20 sm:px-7 md:py-24 lg:px-10">

          <div className="mx-auto max-w-7xl">

            <div data-contact-reveal className="mb-12 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
                <Zap size={14} />
                Simple process
              </span>

              <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Getting help is
                <span className="text-cyan-600 dark:text-cyan-400"> straightforward.</span>
              </h2>

              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
                Follow these simple steps to find the information you need.
              </p>
            </div>

            <div data-contact-stagger className="grid gap-5 md:grid-cols-3">

              {[
                {
                  icon: Search,
                  title: "Choose your topic",
                  description:
                    "Identify whether you need help with an account, booking, journey or operator service.",
                  number: "01",
                },
                {
                  icon: UserRound,
                  title: "Access your account",
                  description:
                    "Sign in to review your personal information and available booking details.",
                  number: "02",
                },
                {
                  icon: LifeBuoy,
                  title: "Find the right assistance",
                  description:
                    "Use the relevant booking information and contact your bus operator when necessary.",
                  number: "03",
                },
              ].map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="relative rounded-3xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300 hover:shadow-xl hover:shadow-blue-500/5 dark:border-white/10 dark:bg-[#0d192b] dark:hover:border-cyan-400/30 sm:p-8"
                  >
                    <div className="flex items-center justify-between">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                        <Icon size={22} />
                      </div>

                      <span className="text-2xl font-black text-slate-200 dark:text-slate-700">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-black text-slate-900 dark:text-white">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                      {step.description}
                    </p>
                  </div>
                );
              })}

            </div>
          </div>
        </section>

        {/* =========================================
            FAQ SECTION
        ========================================= */}

        <section className="relative overflow-hidden bg-linear-to-br from-blue-50 via-white to-cyan-50 px-5 py-20 dark:from-[#081426] dark:via-[#0b192b] dark:to-[#092638] sm:px-7 md:py-28 lg:px-10">

          <div className="pointer-events-none absolute -right-32 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-[100px] dark:bg-cyan-600/10" />

          <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

            {/* FAQ heading */}
            <div data-contact-reveal>

              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-700 dark:border-cyan-400/20 dark:bg-white/5 dark:text-cyan-300">
                <CircleHelp size={15} />
                Frequently asked questions
              </div>

              <h2 className="mt-6 text-3xl font-black leading-tight text-slate-900 dark:text-white sm:text-4xl">
                Got questions?
                <span className="mt-2 block bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
                  We&rsquo;ve got answers.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                Find quick answers to common questions about bus
                bookings, accounts, tickets and travel information.
              </p>

              <div className="mt-8 rounded-2xl border border-blue-200 bg-white/80 p-5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white">
                    <MessageCircle size={21} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Still looking for answers?
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Explore our available help options.
                    </p>
                  </div>
                </div>

                <Link
                  href="/services"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-cyan-600 dark:text-cyan-400"
                >
                  Explore TicketFlow
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* FAQ accordion */}
            <div data-contact-reveal className="space-y-3">

              {faqs.map((faq, index) => (
                <details
                  key={faq.question}
                  className="group overflow-hidden rounded-2xl border border-blue-200/70 bg-white/90 shadow-sm transition-all duration-300 open:border-cyan-300 open:shadow-lg open:shadow-blue-500/5 dark:border-white/10 dark:bg-slate-900/70 dark:open:border-cyan-400/30"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden sm:p-6">
                    <span className="text-sm font-bold leading-6 text-slate-800 dark:text-slate-100 sm:text-base">
                      {faq.question}
                    </span>

                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600 transition-all duration-300 group-open:rotate-180 group-open:bg-blue-600 group-open:text-white dark:bg-blue-500/10 dark:text-cyan-400 dark:group-open:bg-cyan-500 dark:group-open:text-slate-950">
                      <ChevronDown size={17} />
                    </span>
                  </summary>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <div className="border-t border-slate-100 pt-4 dark:border-white/10">
                      <p className="text-sm leading-7 text-slate-500 dark:text-slate-400">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </details>
              ))}

            </div>
          </div>
        </section>

        {/* =========================================
            FINAL CTA
        ========================================= */}

        <section className="relative overflow-hidden px-5 py-20 sm:px-7 md:py-24 lg:px-10">

          <div
            data-contact-reveal
            className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl border border-blue-200/70 bg-linear-to-br from-blue-50 via-white to-cyan-100 px-6 py-14 text-center shadow-xl shadow-blue-900/5 dark:border-slate-700/70 dark:from-[#0c192d] dark:via-[#10243b] dark:to-[#082c3a] sm:px-12 sm:py-16"
          >

            <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl dark:bg-blue-600/10" />
            <div className="pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-600/10" />

            <div className="relative mx-auto max-w-2xl">

              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/25">
                <BusFront size={28} />
              </div>

              <h2 className="mt-7 text-3xl font-black leading-tight text-slate-900 dark:text-white sm:text-4xl">
                Ready for your next
                <span className="block bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
                  adventure?
                </span>
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                Explore available bus journeys, choose your destination
                and make your next travel plan with TicketFlow.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

                <TicketSearchLink className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-7 font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20">
                  Search journeys
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </TicketSearchLink>

                <Link
                  href="/services"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/80 px-7 font-bold text-blue-700 transition-all hover:border-cyan-400 hover:bg-cyan-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-cyan-400/40 dark:hover:bg-cyan-400/5"
                >
                  Explore services
                  <ArrowUpRight size={17} />
                </Link>

              </div>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
