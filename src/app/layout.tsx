import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
export const metadata: Metadata = {
  title: "TicketFlow — Bus Ticketing & Operator SaaS",
  description: "Search, book and manage intercity bus journeys across Bangladesh."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><body><Providers>{children}<SiteFooter /></Providers></body></html>;
}
