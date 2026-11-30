import { Router } from "express";
import { z } from "zod";
import { FlightStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { publishSeatUpdate } from "../lib/realtime.js";

export const flightsRouter = Router();
const searchQuery = z.object({
  from: z.string().trim().length(3).transform((v) => v.toUpperCase()),
  to: z.string().trim().length(3).transform((v) => v.toUpperCase()),
  depart: z.coerce.date(),
  cabin: z.enum(["Economy", "Premium economy", "Business", "First"]).default("Economy"),
  travelers: z.coerce.number().int().min(1).max(9).default(1),
  page: z.coerce.number().int().min(1).default(1),
});

flightsRouter.get("/", async (req, res) => {
  const query = searchQuery.parse(req.query);
  if (query.from === query.to) throw new AppError(400, "Departure and arrival airports must be different", "INVALID_ROUTE");
  const departureAirport = await prisma.airport.findUnique({ where: { iataCode: query.from }, select: { id: true } });
  const arrivalAirport = await prisma.airport.findUnique({ where: { iataCode: query.to }, select: { id: true } });
  if (!departureAirport || !arrivalAirport) return res.json({ flights: [], page: query.page, total: 0 });
  const start = new Date(query.depart);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  const where = {
    departureAirportId: departureAirport.id,
    arrivalAirportId: arrivalAirport.id,
    departureAt: { gte: start, lt: end },
    status: { in: [FlightStatus.SCHEDULED, FlightStatus.BOARDING] },
  };
  const [flights, total] = await prisma.$transaction([
    prisma.flight.findMany({
      where, include: { airline: true, aircraft: true, departureAirport: true, arrivalAirport: true },
      orderBy: { departureAt: "asc" }, skip: (query.page - 1) * 20, take: 20,
    }),
    prisma.flight.count({ where }),
  ]);
  const priceField = query.cabin === "Business" ? "businessPrice" : query.cabin === "First" ? "firstPrice" : "economyPrice";
  res.json({
    flights: flights.map((flight) => ({ ...flight, price: flight[priceField] ?? flight.businessPrice })),
    page: query.page, total,
  });
});

flightsRouter.get("/track/:flightNumber", async (req, res) => {
  const flightNumber = z.string().trim().min(2).max(12).parse(req.params.flightNumber);
  const flight = await prisma.flight.findFirst({
    where: { flightNumber: { equals: flightNumber, mode: "insensitive" } },
    include: { airline: true, departureAirport: true, arrivalAirport: true },
    orderBy: { departureAt: "desc" },
  });
  if (!flight) throw new AppError(404, "Flight not found", "FLIGHT_NOT_FOUND");
  res.json({ flight });
});

flightsRouter.get("/:flightId", async (req, res) => {
  const flightId = z.string().min(1).parse(req.params.flightId);
  const flight = await prisma.flight.findUnique({
    where: { id: flightId },
    include: {
      airline: true, aircraft: true, departureAirport: true, arrivalAirport: true,
      seats: { where: { isAvailable: true, holds: { none: { expiresAt: { gt: new Date() } } } } },
    },
  });
  if (!flight) throw new AppError(404, "Flight not found", "FLIGHT_NOT_FOUND");
  res.json({ flight });
});

flightsRouter.get("/:flightId/seats", async (req, res) => {
  const flightId = z.string().min(1).parse(req.params.flightId);
  const flight = await prisma.flight.findUnique({
    where: { id: flightId },
    include: {
      seats: {
        include: { holds: { where: { expiresAt: { gt: new Date() } }, select: { userId: true, expiresAt: true } } },
        orderBy: { seatNumber: "asc" },
      },
    },
  });
  if (!flight) throw new AppError(404, "Flight not found", "FLIGHT_NOT_FOUND");
  res.json({ seats: flight.seats.map(({ holds, ...seat }) => ({ ...seat, isAvailable: seat.isAvailable && holds.length === 0, heldByYou: holds.some((hold) => hold.userId === req.auth?.sub) })) });
});

flightsRouter.put("/:flightId/seats/:seatId/hold", requireAuth, async (req, res) => {
  const { flightId, seatId } = z.object({ flightId: z.string().min(1), seatId: z.string().min(1) }).parse(req.params);
  const seat = await prisma.seat.findFirst({ where: { id: seatId, flightId } });
  if (!seat || !seat.isAvailable) throw new AppError(409, "This seat is no longer available", "SEAT_UNAVAILABLE");
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.seatHold.deleteMany({ where: { userId: req.auth!.sub, expiresAt: { lte: now } } });
    const currentHold = await tx.seatHold.findUnique({ where: { seatId: seat.id } });
    if (currentHold && currentHold.expiresAt > now && currentHold.userId !== req.auth!.sub) {
      throw new AppError(409, "This seat is being held by another traveler", "SEAT_HELD");
    }
    if (currentHold) {
      await tx.seatHold.update({ where: { seatId: seat.id }, data: { userId: req.auth!.sub, expiresAt: new Date(now.getTime() + 10 * 60_000) } });
    } else {
      await tx.seatHold.create({ data: { seatId: seat.id, userId: req.auth!.sub, expiresAt: new Date(now.getTime() + 10 * 60_000) } });
    }
  });
  publishSeatUpdate(flightId, seat.id, false);
  res.json({ held: true, expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() });
});

flightsRouter.delete("/:flightId/seats/:seatId/hold", requireAuth, async (req, res) => {
  const { flightId, seatId } = z.object({ flightId: z.string().min(1), seatId: z.string().min(1) }).parse(req.params);
  const result = await prisma.seatHold.deleteMany({ where: { seatId, userId: req.auth!.sub } });
  if (result.count) publishSeatUpdate(flightId, seatId, true);
  res.status(204).end();
});
