
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowUpRight,
  BusFront,
  ShieldCheck,
  TicketCheck,
  Facebook,
  Instagram,
  Twitter,
  Github,
  Mail,
  MapPin,
  ArrowUp,
  Heart,
  Sparkles,
} from "lucide-react";

const linkClass =
  "group flex w-fit items-center gap-2 transition-all duration-300 hover:translate-x-1 hover:text-primary";

export function SiteFooter() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const ticketsHref = status === "authenticated" && session?.user
    ? "/dashboard/tickets"
    : "/login?callbackUrl=%2Fdashboard%2Ftickets";

  if (pathname === "/login" || pathname?.startsWith("/dashboard")) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  const exploreLinks = [
    { label: "Search Buses", href: "/search" },
    { label: "About Us", href: "/about" },
    { label: "Our Services", href: "/services" },
    { label: "Contact Us", href: "/contact" },
  ];

  const accountLinks = [
    { label: "Sign In", href: "/login" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "Find Tickets", href: "/search" },
  ];

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-base-300 bg-base-200 text-base-content transition-colors duration-500">

      {/* Decorative Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-primary/10 blur-[100px]" />
        <div className="absolute -right-32 top-20 h-80 w-80 rounded-full bg-secondary/10 blur-[110px]" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/5 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-2 pb-7 pt-16 sm:px-3 lg:px-4">

        {/* Newsletter / CTA Section */}
        <div className="relative mb-16 overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-r from-primary/10 via-base-100 to-secondary/10 p-6 shadow-sm sm:p-9 lg:p-10">

          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-25 border-primary/5" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div className="max-w-xl">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
                <Sparkles size={15} />
                Your Journey Starts Here
              </div>

              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Ready for your next{" "}
                <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                  adventure?
                </span>
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-base-content/65">
                Discover your next destination, find comfortable bus journeys
                and book your tickets with confidence.
              </p>
            </div>

            <Link
              href={ticketsHref}
              className="group inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-secondary px-6 py-3.5 text-sm font-bold text-primary-content shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/30 active:scale-95"
            >
              Explore Journeys
              <ArrowUpRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">

          {/* Brand */}
          <div>
            <Link
              href="/"
              className="group flex w-fit items-center gap-3"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-secondary text-primary-content shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                <BusFront size={25} />
              </span>

              <span className="text-2xl font-black tracking-tight">
                Ticket
                <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Flow
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-base-content/65">
              A smarter way to travel. Discover destinations, compare bus
              journeys, choose your favorite seats and enjoy a seamless
              ticket booking experience.
            </p>

            {/* Trust Badges */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-success/20 bg-success/10 px-3 py-2 text-xs font-semibold text-success">
                <ShieldCheck size={15} />
                Secure Booking
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                <TicketCheck size={15} />
                Digital Tickets
              </span>
            </div>

            {/* Social Links */}
            <div className="mt-7 flex items-center gap-3">
              {[
                { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
                { icon: Github, href: "https://github.com", label: "GitHub" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-base-300 bg-base-100 text-base-content/65 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-content hover:shadow-lg hover:shadow-primary/20"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <nav aria-label="Explore TicketFlow">
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.16em]">
              Explore
            </h3>

            <ul className="space-y-4 text-sm text-base-content/65">
              {exploreLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className={linkClass}>
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50 transition-all group-hover:scale-150 group-hover:bg-primary" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Your account">
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.16em]">
              Your Account
            </h3>

            <ul className="space-y-4 text-sm text-base-content/65">
              {accountLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className={linkClass}>
                    <span className="h-1.5 w-1.5 rounded-full bg-secondary/50 transition-all group-hover:scale-150 group-hover:bg-secondary" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.16em]">
              Get In Touch
            </h3>

            <p className="mb-5 text-sm leading-7 text-base-content/65">
              Have questions about your journey? We are here to help make your
              travel experience better.
            </p>

            <div className="space-y-4 text-sm text-base-content/65">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Mail size={16} />
                </span>
                <span>Customer Support</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <MapPin size={16} />
                </span>
                <span>Travel Across Bangladesh</span>
              </div>
            </div>

            <Link
              href="/contact"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-secondary"
            >
              Contact Support
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 border-t border-base-300 pt-7">

          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <p className="text-xs leading-6 text-base-content/55">
              © {currentYear}{" "}
              <span className="font-bold text-base-content">TicketFlow.</span>
              {" "}All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-base-content/55">
              <Link href="/privacy" className="transition-colors hover:text-primary">
                Privacy Policy
              </Link>

              <Link href="/terms" className="transition-colors hover:text-primary">
                Terms & Conditions
              </Link>

              <Link href="/contact" className="transition-colors hover:text-primary">
                Help Center
              </Link>
            </div>

            <button
              type="button"
              aria-label="Back to top"
              onClick={() =>
                window.scrollTo({ top: 0, behavior: "smooth" })
              }
              className="group flex h-10 w-10 items-center justify-center self-start rounded-xl border border-base-300 bg-base-100 text-base-content transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-content md:self-auto"
            >
              <ArrowUp
                size={18}
                className="transition-transform duration-300 group-hover:-translate-y-1"
              />
            </button>

          </div>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-base-content/45">
            Made with
            <Heart size={12} className="fill-red-500 text-red-500" />
            for better journeys.
          </div>

        </div>
      </div>
    </footer>
  );
}
