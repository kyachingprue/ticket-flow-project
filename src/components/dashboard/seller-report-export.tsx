"use client";

import { Download } from "lucide-react";

type ExportPayment = {
  bookingCode: string;
  route: string;
  amount: string;
  currency: string;
  status: string;
  reference: string;
  createdAt: string;
};

type ExportTrip = {
  busName: string;
  route: string;
  busType: string;
  departureAt: string;
  fare: number;
  currency: string;
  seats: number;
  status: string;
};

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((row) => row.map((value) => {
    const safeValue = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${safeValue.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function SellerReportExport({
  payments,
  trips,
  fareCurrency
}: {
  payments: ExportPayment[];
  trips: ExportTrip[];
  fareCurrency: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className="btn btn-secondary btn-sm gap-2"
        onClick={() => downloadCsv("ticketflow-payments.csv", [
          ["Booking", "Route", "Amount", "Currency", "Status", "Reference", "Created"],
          ...payments.map((payment) => [payment.bookingCode, payment.route, payment.amount, payment.currency, payment.status, payment.reference, payment.createdAt])
        ])}
      >
        <Download size={15} /> Export payments
      </button>
      <button
        type="button"
        className="btn btn-accent btn-sm gap-2"
        onClick={() => downloadCsv("ticketflow-trips.csv", [
          ["Bus", "Route", "Type", "Departure", `Fare (${fareCurrency})`, "Seats", "Status"],
          ...trips.map((trip) => [trip.busName, trip.route, trip.busType, trip.departureAt, `${trip.currency} ${trip.fare}`, String(trip.seats), trip.status])
        ])}
      >
        <Download size={15} /> Export trips
      </button>
    </div>
  );
}
