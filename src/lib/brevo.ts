import { money } from "@/lib/utils";

type BookingEmail = {
  bookingCode: string;
  passengerName: string;
  passengerEmail: string;
  seatNumbers: string[];
  totalAmount: number;
  ticket: {
    busName: string;
    departureAt: Date;
    route: { origin: string; destination: string };
    operator: { companyName: string };
  };
};

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function sendBookingConfirmation(booking: BookingEmail) {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    console.warn("Brevo is not configured; booking email skipped.");
    return;
  }

  const passengerName = escapeHtml(booking.passengerName);
  const passengerEmail = escapeHtml(booking.passengerEmail);
  const bookingCode = escapeHtml(booking.bookingCode);
  const origin = escapeHtml(booking.ticket.route.origin);
  const destination = escapeHtml(booking.ticket.route.destination);
  const operator = escapeHtml(booking.ticket.operator.companyName);
  const busName = escapeHtml(booking.ticket.busName);
  const departure = escapeHtml(new Date(booking.ticket.departureAt).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka"
  }));
  const seats = escapeHtml(booking.seatNumbers.join(", "));
  const total = escapeHtml(money(booking.totalAmount));

  const htmlContent = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your TicketFlow ticket is confirmed</title>
  </head>
  <body style="margin:0;background:#f1f5f9;color:#172033;font-family:Arial,Helvetica,sans-serif;">
    <span style="display:none!important;visibility:hidden;opacity:0;height:0;width:0;overflow:hidden;">Your journey details and passenger-specific booking confirmation from TicketFlow.</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background:#1d4ed8;padding:24px 28px;color:#ffffff;">
                <p style="margin:0;font-size:22px;font-weight:800;letter-spacing:-.4px;">TicketFlow</p>
                <p style="margin:6px 0 0;font-size:13px;color:#dbeafe;">Bus tickets, made simple.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:30px 28px 20px;">
                <p style="margin:0;color:#15803d;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Booking confirmed</p>
                <h1 style="margin:10px 0 8px;color:#0f172a;font-size:28px;line-height:1.25;">Your journey is ready</h1>
                <p style="margin:0;color:#475569;font-size:15px;line-height:1.7;">Hello ${passengerName}, your payment was successful and your bus ticket is confirmed.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;">
                  <tr>
                    <td style="padding:18px 20px;">
                      <p style="margin:0;color:#64748b;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Your route</p>
                      <p style="margin:8px 0 0;color:#1e3a8a;font-size:21px;font-weight:800;line-height:1.4;">${origin} <span style="color:#3b82f6;">&rarr;</span> ${destination}</p>
                      <p style="margin:14px 0 0;color:#475569;font-size:13px;">Booking reference</p>
                      <p style="margin:4px 0 0;color:#0f172a;font-family:monospace;font-size:16px;font-weight:700;">${bookingCode}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 20px;">
                <h2 style="margin:0 0 12px;color:#0f172a;font-size:17px;">Trip details</h2>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <tr><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Operator</td><td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${operator}</td></tr>
                  <tr><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Bus</td><td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${busName}</td></tr>
                  <tr><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Departure</td><td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${departure}</td></tr>
                  <tr><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;">Seats</td><td align="right" style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${seats}</td></tr>
                  <tr><td style="padding:12px 0 4px;color:#0f172a;font-size:14px;font-weight:700;">Total paid</td><td align="right" style="padding:12px 0 4px;color:#1d4ed8;font-size:16px;font-weight:800;">${total}</td></tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 24px;">
                <h2 style="margin:0 0 12px;color:#0f172a;font-size:17px;">Passenger details</h2>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border-radius:12px;">
                  <tr><td style="padding:14px 16px 5px;color:#64748b;font-size:12px;">Passenger</td></tr>
                  <tr><td style="padding:0 16px 12px;color:#0f172a;font-size:14px;font-weight:600;">${passengerName}</td></tr>
                  <tr><td style="padding:0 16px 5px;color:#64748b;font-size:12px;">Confirmation sent to</td></tr>
                  <tr><td style="padding:0 16px 14px;color:#0f172a;font-size:14px;word-break:break-word;">${passengerEmail}</td></tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;">
                <p style="margin:0;color:#475569;font-size:13px;line-height:1.7;">Please arrive at your boarding point at least 20 minutes before departure and keep your booking reference available.</p>
                <p style="margin:12px 0 0;color:#94a3b8;font-size:12px;">Thank you for choosing TicketFlow.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  const textContent = [
    "TicketFlow — Your journey is confirmed",
    `Hello ${booking.passengerName},`,
    `Booking: ${booking.bookingCode}`,
    `Route: ${booking.ticket.route.origin} to ${booking.ticket.route.destination}`,
    `Passenger email: ${booking.passengerEmail}`,
    `Operator: ${booking.ticket.operator.companyName}`,
    `Bus: ${booking.ticket.busName}`,
    `Departure: ${departure}`,
    `Seats: ${booking.seatNumbers.join(", ")}`,
    `Total paid: ${money(booking.totalAmount)}`,
    "Please arrive at your boarding point at least 20 minutes before departure."
  ].join("\n");

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      sender: { name: "TicketFlow", email: process.env.BREVO_SENDER_EMAIL },
      to: [{ email: booking.passengerEmail, name: booking.passengerName }],
      subject: `TicketFlow | Ticket confirmed — ${booking.bookingCode}`,
      htmlContent,
      textContent
    })
  });
  if (!response.ok) throw new Error(`Brevo API returned ${response.status}`);
}
