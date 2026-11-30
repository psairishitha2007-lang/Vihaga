# Architecture

## Runtime boundaries

- `frontend/` is a Next.js 15 App Router client. It talks to the versioned Express API through `NEXT_PUBLIC_API_URL`.
- `backend/` owns validation, authentication, booking state, payments, and real-time events. Prisma is the only persistence boundary.
- `prisma/` is shared by the API, migration scripts, and local seed.
- `mobile/` is an Expo client with a separate native navigation tree and API origin.

The browser stores its short-lived bearer access token in in-memory Zustand state. The API rotates opaque refresh tokens, stores only SHA-256 hashes, and returns browser refresh tokens in an `HttpOnly`, `SameSite=Lax` cookie. Native clients opt into JSON refresh-token responses with `X-Client-Type: mobile`.

## Booking consistency

Seat holds are unique per seat and expire after ten minutes. Booking creation runs in a serializable PostgreSQL transaction: it verifies all requested holds belong to the authenticated user and flight, snapshots fare and seat prices, creates passengers/tickets/payment, consumes the holds, and marks seats unavailable. A failed transaction does not produce a partial booking.

Stripe PaymentIntents are created server-side with an idempotency key derived from the booking ID. The browser never supplies a payment amount. Booking confirmation and loyalty miles are applied by the signature-verified Stripe webhook, not the browser redirect.

## Trust boundaries

- Zod validates all external API payloads.
- The access-token middleware authenticates protected routes; ownership is part of booking queries.
- The admin router applies both authentication and the `ADMIN` role guard.
- CORS allows one configured web origin. Stripe webhook requests use a raw request body and Stripe signature validation.
- The mobile client must use a reachable HTTPS API origin outside local development.

## Operational notes

The database is the source of truth. Socket.IO communicates committed flight, seat, and notification changes to authenticated connections; clients must continue to reload canonical records from the REST API. Redis is included in Compose for deployment evolution but is not currently a rate-limit store or cache.
