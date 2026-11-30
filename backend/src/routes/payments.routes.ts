import Stripe from "stripe";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";

export const paymentsRouter = Router();
paymentsRouter.use(requireAuth);
paymentsRouter.post("/intent", async (req, res) => {
  if (!env.STRIPE_SECRET_KEY) throw new AppError(503, "Online card payments are not configured", "PAYMENTS_UNAVAILABLE");
  const { bookingId } = z.object({ bookingId: z.string().min(1) }).parse(req.body);
  const booking = await prisma.booking.findFirst({ where: { id: bookingId, userId: req.auth!.sub, status: "PENDING" } });
  if (!booking) throw new AppError(404, "Pending booking not found", "BOOKING_NOT_FOUND");
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const intent = await stripe.paymentIntents.create({
    amount: booking.total,
    currency: booking.currency.toLowerCase(),
    metadata: { bookingId: booking.id, bookingReference: booking.reference, userId: req.auth!.sub },
    automatic_payment_methods: { enabled: true },
  }, { idempotencyKey: `booking-${booking.id}` });
  await prisma.payment.updateMany({
    where: { bookingId: booking.id, status: "PENDING" },
    data: { providerPaymentIntentId: intent.id },
  });
  res.json({ clientSecret: intent.client_secret, paymentIntentId: intent.id });
});
