# TicketFlow

TicketFlow is a bus-ticketing and operator-management web application for intercity journeys in Bangladesh. Passengers can search trips and book seats through Stripe Checkout. Sellers and operators manage their own inventory and review workspace reports. Administrators manage platform users, bookings, operators, and trip listings.

This guide explains how the application is structured, how a request moves through it, what each route does, which packages are installed, and how to configure and run the project.

## Table of contents

- [How the application works](#how-the-application-works)
- [Technology and packages](#technology-and-packages)
- [Project structure](#project-structure)
- [Web routes](#web-routes)
- [API routes](#api-routes)
- [Roles and access](#roles-and-access)
- [Booking and payment flow](#booking-and-payment-flow)
- [Database model](#database-model)
- [Configuration](#configuration)
- [Run locally](#run-locally)
- [Commands](#commands)
- [Integrations and operational notes](#integrations-and-operational-notes)

## How the application works

The app uses the Next.js App Router. Most pages and dashboard data are rendered on the server. Interactive features—forms, menus, trip filters, notifications, charts, maps, and theme controls—use React Client Components.

```text
Browser
  ├─ Next.js pages and layouts (src/app)
  ├─ Client interactions and shared UI (src/components)
  └─ Route Handlers (/api/*)
        ├─ Auth.js session and role checks
        ├─ Prisma Client (src/lib/prisma.ts)
        └─ PostgreSQL

Checkout ──> Stripe Checkout ──> signed webhook ──> booking/payment update
                                             └────> optional Brevo confirmation email
```

### Typical passenger journey

1. The home page or `/search` requests available trips from `GET /api/trips`.
2. The trip search UI filters results and displays schedules, fares, and available seats.
3. A passenger signs in or creates an account. New public accounts receive the `PASSENGER` role.
4. Checkout sends selected seats and passenger details to `POST /api/payments/checkout`.
5. The server verifies the account and trip, reserves the seats in a database transaction, and creates a Stripe Checkout session.
6. Stripe returns the passenger to `/dashboard/payments/success`. That handler verifies the session before redirecting to the payment page.
7. Stripe webhooks are independently signature-verified and finalize successful payments. A confirmed booking can trigger a Brevo email.

Trip search responses are cached for 60 seconds and revalidated when inventory changes. Checkout does not trust the browser for the fare, role, or seat availability; it verifies those values against PostgreSQL.

## Technology and packages

### Main runtime packages

| Package | What it is used for |
| --- | --- |
| `next` | App Router, server rendering, route handlers, metadata, image optimization, caching, and production builds. |
| `react`, `react-dom` | UI components and rendering. |
| `next-auth` | Auth.js credentials and Google sign-in, session handling, and sign-out. |
| `@auth/prisma-adapter` | Connects Auth.js to the Prisma user/account models. The app config uses JWT sessions. |
| `@prisma/client` | Typed database queries from server pages, libraries, and route handlers. |
| `bcryptjs` | Password hashing during registration and password verification during sign-in. |
| `zod` | Validation of API request bodies and external service responses. |
| `@tanstack/react-query` | Client-side fetching and caching for interactive trip search and notifications. |
| `stripe` | Stripe Checkout sessions, webhook signature verification, and payment reconciliation. |
| `react-hot-toast` | Success and error notifications. |
| `lucide-react`, `react-icons` | Interface icons. |
| `clsx`, `tailwind-merge` | Conditional and conflict-aware Tailwind class names (`src/lib/utils.ts`). |
| `daisyui`, `tailwindcss` | Theme tokens and utility-based styling. |
| `gsap` | Scroll and entrance animations. |
| `leaflet`, `react-leaflet` | Interactive route map UI. |
| `recharts` | Dashboard charts and analytics. |

### Installed optional or currently unused packages

These are in `package.json`, but are not part of the main current application flow:

| Package | Purpose / note |
| --- | --- |
| `@hookform/resolvers` | Connects schema validators to React Hook Form; no current app component imports it. |
| `@mui/material`, `@mui/icons-material` | Material UI components and icons; the current UI primarily uses Tailwind and DaisyUI. |
| `class-variance-authority` | Utility for defining component style variants; not currently imported by the app. |
| `date-fns` | Date utilities; current date formatting primarily uses JavaScript `Intl`. |
| `firebase` | Firebase client initialization exists in `src/lib/firebase.ts`, but the active login flow is Auth.js, not Firebase Authentication. |

### Development packages

| Package | Purpose |
| --- | --- |
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/leaflet`, `@types/bcryptjs` | TypeScript and type declarations. |
| `eslint`, `eslint-config-next` | Linting. |
| `prisma` | Prisma schema, migration, seed, and client-generation CLI. |
| `tsx` | Runs the TypeScript seed script. |
| `@tailwindcss/postcss` | Tailwind CSS processing through PostCSS. |

## Project structure

```text
src/
  app/
    layout.tsx                      Root providers, metadata, and site footer
    globals.css                     Tailwind, DaisyUI themes, and global styles
    loading.tsx                     Shared route loading UI
    page.tsx                       Home page
    about/, services/, contact/    Public information pages
    search/                        Public trip search
    login/                         Credentials and Google sign-in / registration UI
    dashboard/
      layout.tsx                   Loads the current user and shared dashboard shell
      page.tsx                     Role-aware dashboard landing page
      bookings/, payments/         Passenger booking and payment pages
      seller/                      Seller inventory
      operator/                    Operator trip, booking, and people pages
      admin/                       Admin pages and analytics
    api/                            Next.js Route Handlers
  components/
    dashboard/                     Dashboard shell, forms, charts, and admin widgets
    sound/                          Sound settings and provider
    hooks/                          Shared React hooks
    navbar.tsx, site-footer.tsx     Shared public site navigation
    trip-search-results.tsx         Interactive trip search UI
  lib/
    prisma.ts                       Shared Prisma Client and connection-pool settings
    current-user.ts                 Auth.js session-to-database user lookup
    stripe*.ts                      Stripe and booking/payment workflow helpers
    brevo.ts                        Booking confirmation email
    operator-workspace.ts           Seller/operator inventory scoping
    admin-access.ts                 Admin access checks
    currency.ts                     Currency formatting and minor-unit rules
    bangladesh-*.ts                 Division data and map helpers
    firebase.ts                     Optional Firebase client initialization
prisma/
  schema.prisma                     PostgreSQL models, enums, and relations
  migrations/                       Checked-in database migrations
  seed.ts                           Sample schedule seeder
  data/demo-bus-trips.json          Fictional sample bus trips
public/
  assets and sound files            Static assets served directly
  uploads/profile/                  Local development profile image storage
package.json                        Dependencies and npm scripts
next.config.ts                      Next.js and remote image configuration
postcss.config.mjs                  PostCSS/Tailwind integration
tsconfig.json                       TypeScript configuration
eslint.config.mjs                   ESLint configuration
```

## Web routes

### Public pages

| Path | Page |
| --- | --- |
| `/` | Home page, featured trips, and primary calls to action. |
| `/search` | Public trip search. Supports route/date query parameters. |
| `/about` | About TicketFlow. |
| `/services` | Product and service overview. |
| `/contact` | Contact and help links. |
| `/login` | Sign-in and account creation. |

### Dashboard pages

The dashboard layout checks the signed-in user and shows a role-specific navigation shell. Individual pages and API handlers also verify access; hiding a link in the UI is not the authorization boundary.

| Path | Workspace |
| --- | --- |
| `/dashboard` | Role-aware overview; admins are sent to `/dashboard/admin`. |
| `/dashboard/tickets` | Search tickets from the dashboard. Sellers can browse but cannot purchase; operators are directed to their workspace. |
| `/dashboard/bookings` | Passenger bookings. |
| `/dashboard/payments` | Passenger payment history and Checkout results. |
| `/dashboard/profile` | Passenger, seller, or operator profile. |
| `/dashboard/seller/tickets` | Seller inventory management. |
| `/dashboard/operator/tickets` | Operator ticket browsing. |
| `/dashboard/operator/trips` | Operator routes and schedules. |
| `/dashboard/operator/bookings` | Operator trip bookings. |
| `/dashboard/operator/people` | Operator passenger/seller directory. |
| `/dashboard/reports` | Seller/operator scoped sales reports. |
| `/dashboard/admin` | Admin overview. |
| `/dashboard/admin/analytics` | Platform analytics. |
| `/dashboard/admin/users` | User directory and role controls. |
| `/dashboard/admin/bookings` | Platform booking directory. |
| `/dashboard/admin/operators` | Operator directory. |
| `/dashboard/admin/tickets` | Platform ticket management. |
| `/dashboard/admin/map` | Bangladesh route map. |
| `/dashboard/admin/profile` | Admin profile. |
| `/dashboard/payments/success` | Stripe return handler; verifies the Checkout session and redirects to payments. |

## API routes

All handlers are under `src/app/api`. Server-side handlers validate input and perform role checks where required.

| Method and path | Purpose |
| --- | --- |
| `GET /api/auth/[...nextauth]` | Auth.js provider, session, and callback endpoints. |
| `POST /api/auth/[...nextauth]` | Auth.js sign-in and sign-out callbacks. |
| `POST /api/auth/register` | Validates and creates a passenger account with a bcrypt-hashed password. |
| `GET /api/trips` | Public, cached scheduled-trip search. Accepts `from`, `to`, and `date=YYYY-MM-DD`. |
| `POST /api/bookings` | Disabled; returns HTTP `410`. Use Stripe Checkout to reserve and pay. |
| `POST /api/payments/checkout` | Authenticates a passenger, validates details/seats, reserves inventory, and creates Stripe Checkout. |
| `POST /api/payments/webhook` | Verifies Stripe's signature and applies completed, expired, or failed Checkout events. |
| `PATCH /api/profile` | Updates the signed-in user's profile fields. |
| `POST /api/profile/image` | Validates and stores a profile image. |
| `GET /api/dashboard/notifications` | Returns recent booking updates scoped to the signed-in role/workspace. |
| `GET /api/dashboard/trips` | Lists seller/operator workspace inventory. |
| `POST /api/dashboard/trips` | Creates a seller/operator trip after validating the workspace and trip details. |
| `PATCH /api/dashboard/admin/trips/[tripId]` | Admin ticket update. |
| `DELETE /api/dashboard/admin/trips/[tripId]` | Admin ticket deletion when allowed by booking history. |
| `PATCH /api/dashboard/admin/users/[userId]/role` | Admin role management with protected-role checks. |

## Roles and access

The Prisma `Role` enum defines four roles:

- **PASSENGER** — searches, books, views personal bookings and payments, and manages a profile.
- **SELLER** — manages seller-scoped ticket inventory and reads their sales reports. Sellers can browse trips but cannot buy tickets.
- **OPERATOR** — manages workspace routes/schedules, reviews trip bookings, and reads scoped reports. Operators cannot buy tickets.
- **ADMIN** — accesses platform-level user, booking, operator, ticket, map, and analytics pages.

Public registration does not accept a role from the client; new users default to `PASSENGER`. Seller and operator records are scoped to a deterministic workspace slug. Admin actions check the user's role in the database.

## Booking and payment flow

`POST /api/payments/checkout` is the only supported booking entry point:

1. Checks the current user and rejects seller/operator accounts.
2. Validates the request with Zod, including 1–6 seat numbers and passenger details.
3. Locks the ticket row in a database transaction and checks the trip, seat range, and existing active reservations.
4. Creates a pending booking and payment, then starts Stripe Checkout.
5. Holds seats for up to 35 minutes. Failed Checkout creation releases the pending reservation.
6. A verified Stripe webhook confirms paid bookings or releases failed/expired reservations.
7. The success-return handler also verifies the Stripe session before showing success. The webhook remains the source of truth for asynchronous payment state.

The `BookingStatus` and `PaymentStatus` enums track booking and payment state separately. The application stores booking and payment records; Stripe handles card entry and card data is not stored by this app.

## Database model

The PostgreSQL schema is in `prisma/schema.prisma`.

- `User` stores account/profile details and a `Role`.
- `Account`, `Session`, and `VerificationToken` are Auth.js adapter models. The configured session strategy is JWT.
- `Operator` owns `Ticket` records and optionally links to a user owner.
- `Route` stores an origin and destination.
- `Ticket` represents a scheduled bus inventory item (operator, route, bus, times, fare, seat count, status). It maps to the PostgreSQL table `tickets`.
- `Booking` belongs to a user and ticket, stores seat numbers and passenger details, and has a booking status.
- `Payment` is one-to-one with a booking and stores provider, currency, amount, Checkout IDs, and payment status.

Migrations in `prisma/migrations` add the initial bus-ticket tables, profile address, Stripe payments, seller/operator ownership, and the `Trip`-to-`Ticket` rename.

## Configuration

Create a `.env` file in the repository root. Do not commit credentials. The repository currently does not include a populated `.env.example`.

### Database

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the app. A Neon pooled connection string is supported. |
| `DIRECT_URL` | Yes for Prisma migrations | Direct/unpooled database connection used by the Prisma datasource. |
| `PRISMA_CONNECTION_LIMIT` | No | Overrides the connection string pool limit; defaults to `15`. |
| `PRISMA_POOL_TIMEOUT` | No | Overrides the pool wait timeout; defaults to `30` seconds. |

The Prisma client adds `connect_timeout=15` when the configured URL does not already provide a suitable value.

### Authentication

| Variable | Required | Notes |
| --- | --- | --- |
| `AUTH_SECRET` | Yes for deployment | Secret used by Auth.js to sign/encrypt session tokens. Generate a unique value for each environment. |
| `AUTH_URL` | Recommended in deployment | Canonical app URL for Auth.js; for local development this is usually `http://localhost:3000`. |
| `AUTH_GOOGLE_ID` | Optional | Google OAuth client ID. |
| `AUTH_GOOGLE_SECRET` | Optional | Google OAuth client secret. |

For Google sign-in, register `<APP_ORIGIN>/api/auth/callback/google` as an authorized redirect URI in Google Cloud Console. Credentials sign-in works through the app's Auth.js provider.

### Payments

| Variable | Required | Notes |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | For Checkout | Server-side Stripe secret key. Use a test key locally. |
| `STRIPE_WEBHOOK_SECRET` | For webhooks | Signing secret for `/api/payments/webhook`. |
| `STRIPE_CURRENCY` | No | Three-letter currency; defaults to `bdt`. The Stripe account must support the currency. |
| `APP_BASE_URL` | No | Public application origin used to construct Stripe return URLs; defaults to `http://localhost:3000`. Production URLs must use HTTPS. |

For local webhook testing, use Stripe CLI to forward events to `http://localhost:3000/api/payments/webhook` and set the generated webhook signing secret. The handler processes successful, asynchronous-success, failed, and expired Checkout sessions.

### Optional service settings

| Variable | Required | Notes |
| --- | --- | --- |
| `IMGBB_API_KEY` | For profile-image uploads | Profile uploads use local storage outside production and ImgBB in production. The upload route currently checks this key before either storage path. |
| `BREVO_API_KEY` | No | Enables booking confirmation email delivery through Brevo. |
| `BREVO_SENDER_EMAIL` | No | Verified sender address for Brevo. Without both Brevo settings, email is skipped. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | No | Firebase client initialization only; Firebase is not the active sign-in flow. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | No | Optional Firebase client setting. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | No | Optional Firebase client setting. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | No | Optional Firebase client setting. |

`BREVO_SENDER_NAME` and `NEXT_PUBLIC_APP_URL` may exist in local environment files, but the current source does not read them. The email sender name is currently set to `TicketFlow`, and payment return URLs use `APP_BASE_URL`.

## Run locally

### Requirements

- Node.js 20.9 or later.
- npm.
- PostgreSQL (local or hosted, such as Neon).
- Stripe and Google/Brevo/ImgBB accounts only for the corresponding integrations.

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create the root `.env` file and configure `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET`. Add optional provider/payment settings when using those features.
3. Generate Prisma Client:

   ```bash
   npm run db:generate
   ```

4. Apply migrations:

   ```bash
   npm run db:migrate
   ```

5. Optionally insert fictional demo schedules:

   ```bash
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000`.

Demo schedules are fictional and are not real services. Do not use the seed data as production inventory.

On Windows, stop the development server before regenerating Prisma Client if the Prisma query-engine DLL is locked. After changing `prisma/schema.prisma`, regenerate the client and restart the server.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Runs `prisma generate`, then creates a production Next.js build. |
| `npm run start` | Serves the production build. |
| `npm run lint` | Runs ESLint over the project. |
| `npm run typecheck` | Runs TypeScript with no output. |
| `npm run db:generate` | Generates Prisma Client from the schema. |
| `npm run db:migrate` | Runs `prisma migrate dev` for local development. |
| `npm run db:push` | Pushes schema changes directly without creating migration files; use for prototyping, not a production migration workflow. |
| `npm run db:seed` | Runs the TypeScript seed configured in `package.json`. |

For a deployed database, apply checked-in migrations with:

```bash
npx prisma migrate deploy
```

There is no test script configured in `package.json` at this time.

## Integrations and operational notes

- **Stripe:** Checkout and webhooks require server-side secrets. Keep all Stripe secret values out of `NEXT_PUBLIC_*` variables. Stripe account availability and supported settlement currencies depend on the account's country.
- **Brevo:** Confirmation emails are sent after a booking is confirmed. Email delivery is optional; the booking itself is not dependent on Brevo.
- **Profile images:** The API accepts JPEG, PNG, and WebP files up to 5 MB and checks the file signature. Local development writes to the git-ignored `public/uploads/profile/` folder; production uploads use ImgBB.
- **Firebase:** `src/lib/firebase.ts` initializes a Firebase client, but Auth.js currently handles login and session management. Firebase is not a required part of the login flow.
- **Sounds and themes:** Interaction sounds are controlled by the sound settings/provider. Theme selection is stored in the browser and applied through the root `data-theme` attribute.
- **Route map:** Admin map tiles use OpenStreetMap. Displayed connections are approximate city/division routes, not turn-by-turn road directions.
- **Caching:** `/api/trips` uses Next.js cache tags and a 60-second cache. Inventory writes revalidate the trip cache.
- **Production readiness:** Before handling real customers, configure backups, monitoring, rate limits, privacy/retention policies, operational refund/reconciliation workflows, and reliable background delivery/retry for emails and expiring bookings. Replace demo inventory with verified operator-managed schedules.
