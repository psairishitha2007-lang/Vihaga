# VIHAGA

**Fly Beyond Horizons.** VIHAGA is a premium flight-booking starter ecosystem built as a TypeScript monorepo. It includes a Next.js web experience, an Express API, an Expo mobile client, a PostgreSQL/Prisma data model, Stripe payment intents and webhooks, and real-time flight/seat updates.

## Project structure

```text
.
├── frontend/                 # Next.js App Router, React, Tailwind, Framer Motion
├── mobile/                   # Expo, React Native, NativeWind, React Navigation
├── backend/                  # Express REST API, JWT auth, Socket.IO
├── prisma/                   # PostgreSQL schema and demo flight seed
├── docker/                   # API/web Dockerfiles and Compose stack
├── deployment/               # Railway deployment configuration
├── .github/workflows/        # CI validation
└── .env.example              # Local configuration template
```

## Requirements

- Node.js 22 LTS (Node 20.11+ is supported)
- npm 10+
- PostgreSQL 16+
- Redis 7+ (Compose includes Redis; the current API uses PostgreSQL as its source of truth)

## Local setup

```powershell
Copy-Item .env.example .env
npm install
npm run db:generate
npm run db:migrate --workspace backend
npm run db:seed --workspace backend
npm run dev:api
```

In another terminal:

```powershell
npm run dev:web
```

The web app is available at `http://localhost:3000`; the versioned API and health endpoint are at `http://localhost:4000/api/v1` and `http://localhost:4000/api/v1/health`.

The seed creates airport, airline, aircraft, seat, and 30-day flight inventory for local development. Seeded fares are stored in the currency's minor unit (USD cents). Create an administrator deliberately in a trusted environment; never expose a public role-escalation flow.

## Environment

Copy `.env.example` and set at least:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection |
| `JWT_ACCESS_SECRET` | Access-token signing key (32+ random characters) |
| `JWT_REFRESH_SECRET` | Refresh-token signing key, separate from the access key |
| `WEB_URL` | Exact allowed browser origin for API CORS |
| `NEXT_PUBLIC_API_URL` | Browser-visible API base URL |
| `STRIPE_SECRET_KEY` | Stripe server key; card checkout remains disabled until configured |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature verification secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe browser key |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO origin |
| `REDIS_URL` | Reserved for shared infrastructure integrations |
| `SMTP_*` | Reserved for transactional email delivery |

Use distinct, randomly generated JWT secrets in production. Do not commit `.env` files.

## Implemented product flows

- Responsive luxury home, destination, editorial, offers, and contact experiences.
- Flight search backed by the API, real results/detail pages, cabin selection, booking, protected traveler accounts, saved flights, dashboard, trips, wallet, and loyalty enrollment.
- JWT registration/sign-in, short-lived access tokens, rotating hashed refresh tokens, an HTTP-only refresh cookie for the browser, password hashing, role checks, validation, and account endpoints.
- Seat holds expire after ten minutes; the booking transaction checks the hold, reserves the seats, records passengers/tickets, and creates a pending payment.
- Stripe Payment Element intents are server-created and idempotent. Booking confirmation and loyalty miles are granted only after a Stripe-signed webhook succeeds.
- Authenticated Socket.IO connections receive seat-availability, flight-status, and notification events.
- Admin-protected operational summary, user/flight/airport reads and writes, role changes, and flight-status updates.
- Mobile navigation shell and destination discovery screens with NativeWind-compatible styling.

## Mobile

```powershell
npm run start --workspace mobile
```

Set `EXPO_PUBLIC_API_URL` to a host reachable from your simulator/device (for example, your development machine's LAN address instead of `localhost`). Run on Android/iOS with Expo. The mobile app includes API-backed sign-in, flight search, traveler details, booking history, and a Stripe PaymentSheet. Set `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` and use an Expo development build (Stripe's native module is not available in Expo Go). Production token persistence should be backed by the platform secure store.

## Docker Compose

```powershell
Copy-Item .env.example .env
docker compose -f docker/docker-compose.yml up --build
```

Compose starts PostgreSQL, Redis, API, and web containers. Apply the Prisma migration and seed from a one-off backend container before using search:

```powershell
docker compose -f docker/docker-compose.yml run --rm api npm run db:push --workspace backend
docker compose -f docker/docker-compose.yml run --rm api npm run db:seed --workspace backend
```

For production, provision managed databases, configure the exact web origin and TLS, check in a reviewed Prisma migration and apply it as a release step, and set Stripe webhook delivery to `/api/v1/webhooks/stripe`. `db:push` is for the initial local/Compose database only.

## Validation

```powershell
npm run db:generate
npm run typecheck:api
npm run typecheck:web
npm run build:web
```

## Security and production boundary

The API uses Helmet, a strict CORS origin, request-size limits, global and authentication rate limits, Zod request validation, bcrypt password hashing, short-lived JWT access tokens, hashed rotating refresh tokens, RBAC, owner-scoped booking reads, and Stripe webhook signature verification. Browser refresh credentials are `HttpOnly`, `SameSite=Lax`, and `Secure` in production. APIs authenticate with bearer access tokens, avoiding cookie-based authorization for booking operations.

This repository is a deployable foundation, not a certified airline reservation or payment processor. Airline inventory, fare rules, ticket issuance, refunds, verified-email/OTP delivery, social identity providers, and production-grade AI responses require contracted providers and their credentials. These are not simulated as successful transactions. Stripe must be configured before real card payments can be accepted. Redis and SMTP settings are documented for future shared-cache/rate-limit and messaging integrations.
