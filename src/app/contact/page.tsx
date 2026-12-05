
import { ContactPageContent } from "@/components/contact-page-content";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Contact Us | TicketFlow",
  description:
    "Get help with bus bookings, travel schedules, tickets, account assistance and operator services on TicketFlow.",
  keywords: [
    "TicketFlow contact",
    "bus ticket support",
    "booking assistance",
    "Bangladesh bus tickets",
    "travel support",
  ],
};

export default function ContactPage() {
  return <ContactPageContent />;
}
