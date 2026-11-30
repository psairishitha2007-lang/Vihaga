# API reference

All REST endpoints are prefixed with `/api/v1`. JSON errors use `{ "error": "...", "code": "..." }`. Protected endpoints require `Authorization: Bearer <access-token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Liveness |
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Authenticate with email/password |
| POST | `/auth/refresh` | Refresh credential | Rotate refresh token |
| POST | `/auth/logout` | Refresh credential | Revoke refresh token |
| GET | `/auth/me` | Customer | Current account |
| GET | `/flights?from=JFK&to=LHR&depart=YYYY-MM-DD` | Public | Search live stored inventory |
| GET | `/flights/:flightId` | Public | Itinerary, aircraft, and available seats |
| GET | `/flights/:flightId/seats` | Public | Seat map and current holds |
| PUT/DELETE | `/flights/:flightId/seats/:seatId/hold` | Customer | Acquire/release a ten-minute seat hold |
| GET/POST | `/bookings` | Customer | List/create bookings and tickets |
| GET | `/bookings/:bookingId` | Booking owner | Booking details |
| POST | `/payments/intent` | Booking owner | Create/retrieve the booking PaymentIntent |
| POST | `/webhooks/stripe` | Stripe signature | Apply payment outcome |
| GET/POST/DELETE | `/wishlist` | Customer | Save/remove a flight |
| GET/PATCH | `/notifications` | Customer | Read notifications / mark read |
| GET/PATCH | `/users/profile` | Customer | Read/update profile |
| GET | `/users/wallet` | Customer | Payment totals and loyalty account |
| GET/POST | `/loyalty` | Customer | Read/join the miles program |
| POST | `/newsletter` | Public | Subscribe an email address |
| POST | `/contact` | Public | Persist a customer-service message |
| POST | `/chat` | Customer | Persist a request and return curated guidance |
| `/admin/*` | ADMIN | Operational metrics, users, airports, flights, and flight status |

Socket.IO authenticates with `auth.token`. Clients can emit `flight:subscribe` and `flight:unsubscribe`; the server emits `flight:status`, `seat:availability`, and `notification:new` to authorized flight rooms or the connected account room.
