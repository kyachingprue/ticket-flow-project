type BookingEmail = {
  bookingCode: string; passengerName: string; passengerEmail: string;
  seatNumbers: string[]; totalAmount: number;
  ticket: { busName: string; departureAt: Date; route: { origin: string; destination: string }; operator: { companyName: string } }
};
export async function sendBookingConfirmation(booking: BookingEmail) {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    console.warn("Brevo is not configured; booking email skipped."); return;
  }
  const date = new Date(booking.ticket.departureAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
  const htmlContent = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:28px;color:#172033"><h1 style="color:#2563eb">Your ticket is confirmed!</h1><p>Hello ${escapeHtml(booking.passengerName)}, your TicketFlow bus ticket is confirmed.</p><div style="background:#f1f5f9;padding:20px;border-radius:12px"><h2>${escapeHtml(booking.ticket.route.origin)} → ${escapeHtml(booking.ticket.route.destination)}</h2><p><b>Booking:</b> ${escapeHtml(booking.bookingCode)}</p><p><b>Operator:</b> ${escapeHtml(booking.ticket.operator.companyName)}</p><p><b>Bus:</b> ${escapeHtml(booking.ticket.busName)}</p><p><b>Departure:</b> ${escapeHtml(date)}</p><p><b>Seats:</b> ${escapeHtml(booking.seatNumbers.join(", "))}</p><p><b>Total:</b> ৳${booking.totalAmount}</p></div><p>Please arrive at the boarding point at least 20 minutes early.</p><p>Thank you for choosing TicketFlow.</p></div>`;
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "accept": "application/json", "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ sender: { name: process.env.BREVO_SENDER_NAME ?? "TicketFlow Tickets", email: process.env.BREVO_SENDER_EMAIL },
      to: [{ email: booking.passengerEmail, name: booking.passengerName }], subject: `Ticket confirmed — ${booking.bookingCode}`, htmlContent })
  });
  if (!response.ok) throw new Error(`Brevo API returned ${response.status}`);
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!)); }
