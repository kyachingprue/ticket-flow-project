ALTER TYPE "TripStatus" RENAME TO "TicketStatus";

ALTER TABLE "Trip" RENAME TO "tickets";
ALTER TABLE "tickets" RENAME CONSTRAINT "Trip_pkey" TO "tickets_pkey";
ALTER TABLE "tickets" RENAME CONSTRAINT "Trip_operatorId_fkey" TO "tickets_operatorId_fkey";
ALTER TABLE "tickets" RENAME CONSTRAINT "Trip_routeId_fkey" TO "tickets_routeId_fkey";

ALTER TABLE "Booking" RENAME COLUMN "tripId" TO "ticketId";
ALTER TABLE "Booking" RENAME CONSTRAINT "Booking_tripId_fkey" TO "Booking_ticketId_fkey";

ALTER INDEX "Trip_departureAt_status_idx" RENAME TO "tickets_departureAt_status_idx";
ALTER INDEX "Booking_tripId_status_idx" RENAME TO "Booking_ticketId_status_idx";
