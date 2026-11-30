import { randomBytes } from "node:crypto";
import { CabinClass, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import { publishSeatUpdate } from "../lib/realtime.js";

export const bookingsRouter = Router();
bookingsRouter.use(requireAuth);
bookingsRouter.get("/", async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { userId: req.auth!.sub },
    include: { tickets: { include: { passenger: true, flight: { include: { airline: true, departureAirport: true, arrivalAirport: true } } } }, payments: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ bookings });
});

const bookingSchema = z.object({
  flightId: z.string().min(1),
  cabinClass: z.nativeEnum(CabinClass).default(CabinClass.ECONOMY),
  passengers: z.array(z.object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    dateOfBirth: z.coerce.date().optional(),
    passportNumber: z.string().trim().max(32).optional(),
  })).min(1).max(9),
  seatIds: z.array(z.string().min(1)).max(9).default([]),
});

bookingsRouter.post("/", async (req, res) => {
  const input = bookingSchema.parse(req.body);
  if (input.seatIds.length && input.seatIds.length !== input.passengers.length) {
    throw new AppError(400, "Choose one seat for each traveler or leave seats unselected", "INVALID_SEAT_SELECTION");
  }
  const flight = await prisma.flight.findUnique({ where: { id: input.flightId } });
  if (!flight || !["SCHEDULED", "BOARDING"].includes(flight.status)) throw new AppError(404, "This flight is no longer available", "FLIGHT_UNAVAILABLE");
  const unitPrice = input.cabinClass === "FIRST" ? flight.firstPrice ?? flight.businessPrice : input.cabinClass === "BUSINESS" || input.cabinClass === "PREMIUM_ECONOMY" ? flight.businessPrice : flight.economyPrice;
  const booking = await prisma.$transaction(async (tx) => {
    const holds = input.seatIds.length ? await tx.seatHold.findMany({
      where: { seatId: { in: input.seatIds }, userId: req.auth!.sub, expiresAt: { gt: new Date() }, seat: { flightId: flight.id, isAvailable: true } },
      include: { seat: true },
    }) : [];
    if (holds.length !== input.seatIds.length) throw new AppError(409, "One or more selected seats are no longer held for you", "SEAT_HOLD_EXPIRED");
    const seatExtras = holds.reduce((sum, hold) => sum + hold.seat.extraPrice, 0);
    const subtotal = unitPrice * input.passengers.length + seatExtras;
    const taxes = Math.round(subtotal * 0.12);
    const created = await tx.booking.create({
      data: {
        reference: `VH${randomBytes(5).toString("hex").toUpperCase()}`,
        userId: req.auth!.sub,
        subtotal, taxes, total: subtotal + taxes, currency: flight.currency,
        tickets: {
          create: input.passengers.map((person, index) => ({
            fareClass: input.cabinClass, price: unitPrice + (holds.find((hold) => hold.seatId === input.seatIds[index])?.seat.extraPrice ?? 0), ticketNumber: `VH-${randomBytes(6).toString("hex").toUpperCase()}`,
            flight: { connect: { id: flight.id } },
            ...(input.seatIds[index] ? { seat: { connect: { id: input.seatIds[index] } } } : {}),
            passenger: { create: { ...person, userId: req.auth!.sub } },
          })),
        },
        payments: { create: { amount: subtotal + taxes, currency: flight.currency } },
      },
      include: { tickets: { include: { passenger: true } }, payments: true },
    });
    if (input.seatIds.length) {
      await tx.seat.updateMany({ where: { id: { in: input.seatIds }, flightId: flight.id, isAvailable: true }, data: { isAvailable: false } });
      await tx.seatHold.deleteMany({ where: { seatId: { in: input.seatIds }, userId: req.auth!.sub } });
    }
    await tx.auditLog.create({ data: { userId: req.auth!.sub, action: "BOOKING_CREATED", resource: created.id } });
    return created;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  for (const seatId of input.seatIds) publishSeatUpdate(flight.id, seatId, false);
  res.status(201).json({ booking });
});

bookingsRouter.get("/:bookingId", async (req, res) => {
  const booking = await prisma.booking.findFirst({
    where: { id: req.params.bookingId, userId: req.auth!.sub },
    include: { tickets: { include: { passenger: true, flight: { include: { airline: true, departureAirport: true, arrivalAirport: true } } } }, payments: true },
  });
  if (!booking) throw new AppError(404, "Booking not found", "BOOKING_NOT_FOUND");
  res.json({ booking });
});
