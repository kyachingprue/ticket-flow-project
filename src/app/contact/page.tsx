import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BusFront, CircleHelp, LayoutDashboard, Search } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { TicketSearchLink } from "@/components/ticket-search-link";

export const metadata: Metadata = {
  title: "Contact | TicketFlow",
  description: "Find the right place to get help with TicketFlow trips, bookings and operator services."
};

const contactOptions = [
  {
    icon: LayoutDashboard,
    title: "Account or booking help",
    description: "Sign in to review your account and booking information.",
    label: "Go to sign in",
    href: "/login"
  },
  {
    icon: Search,
    title: "Find a trip",
    description: "Search for a journey by origin, destination and travel date.",
    label: "Search journeys",
    href: "/search"
  },
  {
    icon: BusFront,
    title: "Operator services",
    description: "Learn about the tools TicketFlow provides for bus operators.",
    label: "View services",
    href: "/services"
  }
];

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="bg-base-200 px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-7xl">
            <span className="badge badge-primary badge-outline gap-2 px-4 py-4">
              <CircleHelp size={15} /> Contact TicketFlow
            </span>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
              <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
                How can we help with your journey?
              </h1>
              <p className="max-w-xl leading-8 text-base-content/65 lg:justify-self-end">
                Choose an option below to get to the right place for account, trip or operator information.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
          <div className="grid gap-5 md:grid-cols-3">
            {contactOptions.map(({ icon: Icon, title, description, label, href }) => (
              <article key={title} className="card border border-base-300 bg-base-100 p-7">
                <span className="mb-5 w-fit rounded-2xl bg-primary/10 p-3 text-primary"><Icon size={24} /></span>
                <h2 className="text-xl font-bold">{title}</h2>
                <p className="mt-3 min-h-14 leading-7 text-base-content/60">{description}</p>
                {href === "/search" ? (
                  <TicketSearchLink className="btn btn-ghost mt-5 w-fit gap-2 px-0 text-primary">
                    {label} <ArrowRight size={17} />
                  </TicketSearchLink>
                ) : (
                  <Link href={href} className="btn btn-ghost mt-5 w-fit gap-2 px-0 text-primary">
                    {label} <ArrowRight size={17} />
                  </Link>
                )}
              </article>
            ))}
          </div>
          <div className="mt-10 rounded-2xl border border-base-300 bg-base-200 p-6 md:p-8">
            <h2 className="text-lg font-bold">Need help with an existing booking?</h2>
            <p className="mt-2 max-w-3xl leading-7 text-base-content/60">
              Sign in to view your account and booking details. Keep your booking information available when asking your bus operator about a trip.
            </p>
            <Link href="/login" className="btn btn-primary mt-5 gap-2">Sign in to your account <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>
    </>
  );
}
