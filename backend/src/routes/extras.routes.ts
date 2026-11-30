import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import { UserRole } from "@prisma/client";
import { publishFlightStatus, publishUserNotification } from "../lib/realtime.js";
import { randomUUID } from "node:crypto";

export const wishlistRouter = Router();
wishlistRouter.use(requireAuth);
wishlistRouter.get("/", async (req, res) => res.json({ items: await prisma.wishlist.findMany({ where: { userId: req.auth!.sub }, include: { flight: { include: { airline: true, departureAirport: true, arrivalAirport: true } } } }) }));
wishlistRouter.post("/", async (req, res) => {
  const { flightId } = z.object({ flightId: z.string().min(1) }).parse(req.body);
  const flight = await prisma.flight.findUnique({ where: { id: flightId }, select: { id: true } });
  if (!flight) throw new AppError(404, "Flight not found", "FLIGHT_NOT_FOUND");
  const item = await prisma.wishlist.upsert({ where: { userId_flightId: { userId: req.auth!.sub, flightId } }, create: { userId: req.auth!.sub, flightId }, update: {} });
  res.status(201).json({ item });
});
wishlistRouter.delete("/:flightId", async (req, res) => {
  await prisma.wishlist.deleteMany({ where: { userId: req.auth!.sub, flightId: req.params.flightId } });
  res.status(204).end();
});

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);
notificationsRouter.get("/", async (req, res) => res.json({ notifications: await prisma.notification.findMany({ where: { userId: req.auth!.sub }, orderBy: { createdAt: "desc" }, take: 50 }) }));
notificationsRouter.patch("/:id/read", async (req, res) => {
  const result = await prisma.notification.updateMany({ where: { id: req.params.id, userId: req.auth!.sub }, data: { readAt: new Date() } });
  if (!result.count) throw new AppError(404, "Notification not found", "NOTIFICATION_NOT_FOUND");
  res.status(204).end();
});

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("ADMIN"));
adminRouter.get("/overview", async (_req, res) => {
  const [users, bookings, flights, revenue] = await Promise.all([
    prisma.user.count(), prisma.booking.count(), prisma.flight.count(),
    prisma.payment.aggregate({ where: { status: "SUCCEEDED" }, _sum: { amount: true } }),
  ]);
  res.json({ users, bookings, flights, revenueMinorUnits: revenue._sum.amount ?? 0 });
});
adminRouter.get("/users", async (req, res) => {
  const page = z.coerce.number().int().min(1).default(1).parse(req.query.page);
  const [users, total] = await Promise.all([
    prisma.user.findMany({ select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * 25, take: 25 }),
    prisma.user.count(),
  ]);
  res.json({ users, total, page });
});
adminRouter.get("/flights", async (req, res) => {
  const page = z.coerce.number().int().min(1).default(1).parse(req.query.page);
  const [flights, total] = await Promise.all([
    prisma.flight.findMany({
      include: { airline: true, aircraft: true, departureAirport: true, arrivalAirport: true },
      orderBy: { departureAt: "desc" }, skip: (page - 1) * 25, take: 25,
    }),
    prisma.flight.count(),
  ]);
  res.json({ flights, total, page });
});
adminRouter.post("/flights", async (req, res) => {
  const input = z.object({
    flightNumber: z.string().trim().min(2).max(12),
    airlineId: z.string().min(1),
    aircraftId: z.string().min(1),
    departureAirportId: z.string().min(1),
    arrivalAirportId: z.string().min(1),
    departureAt: z.coerce.date(),
    arrivalAt: z.coerce.date(),
    economyPrice: z.number().int().positive(),
    businessPrice: z.number().int().positive(),
    firstPrice: z.number().int().positive().optional(),
    currency: z.string().length(3).default("USD"),
  }).refine((value) => value.arrivalAt > value.departureAt, { path: ["arrivalAt"], message: "Arrival must be after departure" }).parse(req.body);
  const durationMinutes = Math.round((input.arrivalAt.getTime() - input.departureAt.getTime()) / 60_000);
  const flight = await prisma.flight.create({
    data: { ...input, durationMinutes },
    include: { airline: true, aircraft: true, departureAirport: true, arrivalAirport: true },
  });
  await prisma.auditLog.create({ data: { userId: req.auth!.sub, action: "FLIGHT_CREATED", resource: flight.id } });
  res.status(201).json({ flight });
});
adminRouter.get("/airports", async (req, res) => {
  const page = z.coerce.number().int().min(1).default(1).parse(req.query.page);
  const airports = await prisma.airport.findMany({ orderBy: { city: "asc" }, skip: (page - 1) * 50, take: 50 });
  res.json({ airports, page });
});
adminRouter.post("/airports", async (req, res) => {
  const input = z.object({
    iataCode: z.string().trim().length(3).transform((value) => value.toUpperCase()),
    name: z.string().trim().min(2).max(160),
    city: z.string().trim().min(1).max(100),
    country: z.string().trim().min(1).max(100),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  }).parse(req.body);
  const airport = await prisma.airport.create({ data: input });
  await prisma.auditLog.create({ data: { userId: req.auth!.sub, action: "AIRPORT_CREATED", resource: airport.id } });
  res.status(201).json({ airport });
});
adminRouter.patch("/users/:userId/role", async (req, res) => {
  const { role } = z.object({ role: z.nativeEnum(UserRole) }).parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.params.userId },
    data: { role },
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });
  res.json({ user });
});
adminRouter.patch("/flights/:flightId/status", async (req, res) => {
  const { status } = z.object({ status: z.enum(["SCHEDULED", "DELAYED", "BOARDING", "DEPARTED", "ARRIVED", "CANCELLED"]) }).parse(req.body);
  const flight = await prisma.flight.update({ where: { id: req.params.flightId }, data: { status }, select: { id: true, status: true, flightNumber: true } });
  publishFlightStatus(flight.id, flight);
  res.json({ flight });
});

export const usersRouter = Router();
usersRouter.use(requireAuth);
usersRouter.get("/profile", async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.auth!.sub },
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true, createdAt: true },
  });
  if (!user) throw new AppError(404, "Account not found", "USER_NOT_FOUND");
  res.json({ user });
});
usersRouter.patch("/profile", async (req, res) => {
  const input = z.object({
    firstName: z.string().trim().min(1).max(80).optional(),
    lastName: z.string().trim().min(1).max(80).optional(),
    phone: z.string().trim().max(30).nullable().optional(),
  }).refine((value) => Object.keys(value).length > 0, "Provide at least one profile field").parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.auth!.sub }, data: input,
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, avatarUrl: true },
  });
  res.json({ user });
});
usersRouter.get("/wallet", async (req, res) => {
  const [loyalty, payments] = await Promise.all([
    prisma.loyaltyAccount.findUnique({ where: { userId: req.auth!.sub } }),
    prisma.payment.aggregate({ where: { booking: { userId: req.auth!.sub }, status: "SUCCEEDED" }, _sum: { amount: true } }),
  ]);
  res.json({ loyalty, paidAmountMinorUnits: payments._sum.amount ?? 0 });
});

export const loyaltyRouter = Router();
loyaltyRouter.use(requireAuth);
loyaltyRouter.get("/", async (req, res) => {
  const account = await prisma.loyaltyAccount.findUnique({ where: { userId: req.auth!.sub } });
  res.json({ account });
});
loyaltyRouter.post("/", async (req, res) => {
  const account = await prisma.loyaltyAccount.upsert({
    where: { userId: req.auth!.sub },
    create: { userId: req.auth!.sub, memberNumber: `VH${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}` },
    update: {},
  });
  res.status(201).json({ account });
});

export const publicFormsRouter = Router();
publicFormsRouter.post("/newsletter", async (req, res) => {
  const { email } = z.object({ email: z.string().email().max(254) }).parse(req.body);
  await prisma.newsletterSubscription.upsert({
    where: { email: email.toLowerCase() }, create: { email: email.toLowerCase() }, update: {},
  });
  res.status(201).json({ subscribed: true });
});
publicFormsRouter.post("/contact", async (req, res) => {
  const message = z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().email().max(254),
    subject: z.string().trim().min(3).max(160),
    message: z.string().trim().min(10).max(5000),
  }).parse(req.body);
  await prisma.contactMessage.create({ data: message });
  res.status(201).json({ received: true });
});
