# TicketFlow — Bus ticketing + operator SaaS

A Next.js App Router / TypeScript starter tailored for a Bangladesh intercity bus-ticketing business. It includes a passenger-facing booking experience, role-aware dashboard shell, Prisma data model, Neon PostgreSQL, Auth.js, Next.js server caching and Brevo transactional email.

## Included roles

- `PASSENGER`: search trips, reserve seats, view own tickets.
- `SELLER`: create bus trips, manage seller-owned inventory, and review scoped sales and payment reports.
- `OPERATOR`: manage fleet, schedules, seat inventory and operator analytics.
- `ADMIN`: manage users, operators, routes, commissions and platform reports.

The dashboard provides separate passenger, seller, and operator workspaces. Seller and operator trips, bookings, notifications, and reports are scoped to their workspace; operator accounts use dedicated route/schedule and passenger-booking pages. Admin management workflows are not enabled.

## Setup

1. Install Node.js 20.9+.
2. Extract this ZIP and open the project folder.
3. Copy `.env.example` to `.env` and fill the credentials.
4. Install packages: `npm install`.
5. Generate Prisma client: `npm run db:generate`.
6. Create tables: `npm run db:migrate`.
7. Optional fictional demo schedules: `npm run db:seed` (loads 30 records from `prisma/data/demo-bus-trips.json` into the configured PostgreSQL database).
8. Start Next.js: `npm run dev`.

Open `http://localhost:3000`.

On Windows, stop the development server before running `npm run db:generate`; a running Next.js process can lock Prisma's query-engine DLL. `npm run dev` uses the generated client without regenerating it on every start. If you change `prisma/schema.prisma`, stop the server, run `npm run db:generate`, then restart the server.

## Required external setup

### Neon PostgreSQL
Create a Neon project and use its pooled connection string for `DATABASE_URL`; keep `sslmode=require`. Prisma defaults to a pool of 15 connections and a 30-second pool wait. Set `PRISMA_CONNECTION_LIMIT` or `PRISMA_POOL_TIMEOUT` to tune these values for your database plan; existing connection-string parameters are preserved unless the matching environment variable is set.

The Prisma `Ticket` model maps to PostgreSQL's `tickets` table, and bookings reference tickets through `ticketId`. Apply checked-in schema migrations to existing databases with `npx prisma migrate deploy`; the ticket rename migration preserves existing records.

### Auth.js Google OAuth
Create OAuth credentials in Google Cloud Console. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI (and the matching production callback URL when deployed). Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and generate `AUTH_SECRET`. The login page supports email/password registration and sign-in as well as Google OAuth; sessions use JWTs.

### Passenger dashboard and profile images
Authenticated users are sent to a protected passenger dashboard with account-scoped booking history, payment history, profile settings, and recent booking activity. Apply the profile-address and payment migrations locally with `npm run db:migrate` or to a hosted database with `npx prisma migrate deploy` before using these features. In development, validated JPG, PNG, and WebP profile photos up to 5 MB are saved under the git-ignored `public/uploads/profile/` directory. Production uploads use ImgBB and require the server-only `IMGBB_API_KEY` environment variable; hosted production deployments should use durable object storage if ImgBB is unavailable.

### Seller workspace
Seller accounts can browse available trips without purchasing, publish scheduled bus trips from **Ticket inventory**, and review their own bookings, payment activity, six-month revenue chart, and CSV reports. Seller queries use an opaque, deterministic operator slug scoped to the signed-in seller; legacy seller slugs are also recognized. The schema includes an optional `Operator.ownerId` relation, with an additive migration to keep the database schema aligned. Seller access requires an account whose role is assigned as `SELLER`; public registration does not let users assign their own role.

### Operator workspace
Operator accounts get a dedicated operations overview, **Find tickets** for read-only availability and operator/company details, **Routes & schedules** for publishing trip inventory, **Trip bookings** for seat demand without passenger contact details, scoped sales reports, and aggregate platform account counts by role (no IDs or personal details). Operator data uses a deterministic workspace slug with legacy-slug compatibility. Operator accounts, like sellers, cannot purchase tickets; checkout enforces this against the current database role.

### Admin workspace
Accounts assigned the `ADMIN` role have a platform overview, paginated account and booking directories, operator management views, all-trip editing and safe deletion for trips without booking history, a Recharts analytics workspace, and a responsive Bangladesh route map using OpenStreetMap tiles. The map uses approximate city-center connections for supported divisions and legacy trip locations, not turn-by-turn road directions. Administrators can promote non-admin accounts to passenger, seller, or operator, but admin accounts cannot be changed or assigned through this interface. Admin pages and write APIs verify the account role against the database and do not expose credentials or payment card data.

### Interaction sounds
Short synthesized click sounds are available for buttons and navigation links throughout the site. They are off by default; visitors can enable or disable them with the floating sound control. The preference is saved in their browser.

### Firebase
Create a Firebase web app and enable Google provider under Authentication. Add the `NEXT_PUBLIC_FIREBASE_*` values. Firebase client initialization is included; the current login uses Auth.js Google provider directly. If Firebase must be the identity broker, verify Firebase ID tokens server-side before creating your own session; do not trust client-supplied user IDs.

### Next.js caching
Trip search uses Next.js `unstable_cache` with a 60-second revalidation period and a `trips` cache tag. HTTP responses also use a 60-second shared-cache lifetime.

### Fictional demo schedules
The JSON dataset contains fictional operators and trips for testing Find Tickets filters. Running `npm run db:seed` uses dates relative to the current day and updates the same sample schedules on repeat runs. These are sample records, not real services or bookable tickets.

### Brevo
Verify your sender/domain in Brevo, create an API key, and set `BREVO_API_KEY` and `BREVO_SENDER_EMAIL`. Booking confirmation emails use the TicketFlow sender name, include passenger-specific booking details, and are sent after a successful booking. For production, enqueue email delivery with retries/outbox rather than relying on an in-request send.

### Stripe Checkout
Ticket purchases use Stripe-hosted Checkout. Set these server-side environment variables (never prefix secret keys with `NEXT_PUBLIC_`):

- `STRIPE_SECRET_KEY`: Stripe test key for development, live key only after launch readiness.
- `STRIPE_WEBHOOK_SECRET`: signing secret for the webhook endpoint `/api/payments/webhook`.
- `APP_BASE_URL`: public HTTPS origin in production (for example `https://tickets.example.com`); defaults to `http://localhost:3000` for local development.
- `STRIPE_CURRENCY`: optional three-letter currency code, defaults to `bdt`. Trip fares must be entered in this currency; the configured Stripe account must support it for settlement/presentment.

For local testing, use Stripe test mode and forward events to `http://localhost:3000/api/payments/webhook` with the Stripe CLI; configure the generated `whsec_...` value as `STRIPE_WEBHOOK_SECRET`. Enable `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, and `checkout.session.expired` events. Use Stripe test card details only.

Stripe account availability is country-specific; Bangladesh is not currently listed as a supported country for opening a Stripe account. You need an eligible Stripe account and must confirm your account supports the selected currency before using Checkout. No Stripe keys are included in this repository. A booking is confirmed only after Stripe verifies the payment; card details are handled by Stripe and are not stored here.

## Important production work before accepting real payments

This is a runnable foundation, not a fully audited commercial ticketing system. Before going live:

- Complete payment operations such as refunds, reconciliation, monitoring and dispute handling. Do not mark paid until Stripe confirms payment.
- Replace seeded demo inventory with verified operator-managed trips and real seat maps.
- Checkout atomically holds requested seats with expiry and serializes reservations per trip. At larger scale, evaluate a dedicated seat-inventory/unique-seat model and robust transaction retry handling.
- Add password reset, phone verification, passenger booking history, PDF/QR ticket, cancellation/refund rules and boarding pass.
- Add role/tenant-scoped authorization to every API and dashboard action. Never allow a client to set its own role.
- Add rate limiting, audit logs, CSRF/origin protections, monitoring, backups and privacy/retention policy.
- Add background jobs for Brevo retries and booking expiry.
- Configure deployment environment variables and database migrations in CI/CD.

## Technology notes

- Next.js App Router provides routing and metadata. `react-helmet-async` is intentionally omitted because it is designed for client-side React routing and conflicts with the Next.js metadata approach.
- `@tanstack/react-query` is installed and wired globally; server components are used for initial dashboard data.
- `shadcn/ui` is a component-generation workflow, not a runtime package. The starter uses Tailwind + DaisyUI classes. Run the shadcn CLI and add selected components if you want shadcn primitives.
- Material UI is installed for optional specialist widgets. Avoid mixing MUI and DaisyUI styling on the same component.
- Firebase SDK is initialized; Auth.js Google OAuth is the active login route in this starter.
- The Find Tickets page reads scheduled trips, routes and operators from PostgreSQL through `/api/trips`. It supports date, operator, bus type, availability and fare filters; publish trip records in the database to make them searchable.

## Useful commands

```bash
npm run dev
npm run typecheck
npm run db:generate
npm run db:migrate
npm run db:seed
npm run build
```
