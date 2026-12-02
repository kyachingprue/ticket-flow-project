"use client";

import Link from "next/link";
import { ArrowUpRight, BusFront, ShieldCheck, TicketCheck } from "lucide-react";
import { usePathname } from "next/navigation";

const linkClass = "transition-colors hover:text-primary";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname?.startsWith("/dashboard")) return null;

  return (
    <footer className="border-t border-base-300 bg-base-200">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 md:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex w-fit items-center gap-3 text-xl font-black tracking-tight">
              <span className="rounded-xl bg-primary p-2 text-primary-content"><BusFront size={22} /></span>
              Ticket<span className="text-primary">Flow</span>
            </Link>
            <p className="mt-4 max-w-sm leading-7 text-base-content/65">
              A simpler way to find your next bus, choose a seat and get ready for the journey.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-base-content/70">
              <span className="badge badge-outline gap-1.5 py-3"><ShieldCheck size={14} /> Secure booking</span>
              <span className="badge badge-outline gap-1.5 py-3"><TicketCheck size={14} /> Digital tickets</span>
            </div>
          </div>

          <nav aria-label="Explore TicketFlow">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-base-content">Explore</h2>
            <ul className="space-y-3 text-sm text-base-content/65">
              <li><Link className={linkClass} href="/search">Search buses</Link></li>
              <li><Link className={linkClass} href="/about">About TicketFlow</Link></li>
              <li><Link className={linkClass} href="/services">Services</Link></li>
              <li><Link className={linkClass} href="/contact">Contact</Link></li>
            </ul>
          </nav>

          <nav aria-label="Your account">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-base-content">Your account</h2>
            <ul className="space-y-3 text-sm text-base-content/65">
              <li><Link className={linkClass} href="/login">Sign in or create an account</Link></li>
              <li><Link className={linkClass} href="/dashboard">Dashboard</Link></li>
              <li><Link className={linkClass} href="/search">Find a ticket</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-base-content">Travel with confidence</h2>
            <p className="text-sm leading-6 text-base-content/65">
              Compare available journeys and keep your trip details together in one place.
            </p>
            <Link href="/search" className="btn btn-primary btn-sm mt-5 gap-2">
              Plan a journey <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-base-300 pt-6 text-xs text-base-content/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TicketFlow. All rights reserved.</p>
          <Link href="/" className="w-fit transition-colors hover:text-primary">Making every journey easier.</Link>
        </div>
      </div>
    </footer>
  );
}
