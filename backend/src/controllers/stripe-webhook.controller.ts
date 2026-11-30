import Stripe from "stripe";
import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { publishUserNotification } from "../lib/realtime.js";

export async function stripeWebhook(req: Request, res: Response) {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(503, "Payment webhook is not configured", "PAYMENTS_UNAVAILABLE");
  }
  const signature = req.header("stripe-signature");
  if (!signature || !Buffer.isBuffer(req.body)) {
    throw new AppError(400, "Invalid payment webhook request", "INVALID_WEBHOOK");
  }
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError(400, "Payment webhook signature could not be verified", "INVALID_WEBHOOK_SIGNATURE");
  }

  if (event.type === "payment_intent.succeeded" || event.type === "payment_intent.payment_failed") {
    const intent = event.data.object;
    const result = await prisma.$transaction(async (tx): Promise<{ userId: string; notification: { id: string; title: string; body: string; createdAt: Date } } | null> => {
      const payment = await tx.payment.findFirst({
        where: { providerPaymentIntentId: intent.id },
        include: { booking: true },
      });
      if (!payment) return null;
      if (event.type === "payment_intent.succeeded") {
        const transition = await tx.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: { status: "SUCCEEDED" },
        });
        if (!transition.count) return null;
        await tx.booking.updateMany({ where: { id: payment.bookingId, status: "PENDING" }, data: { status: "CONFIRMED" } });
        const notification = await tx.notification.create({
          data: {
            userId: payment.booking.userId,
            title: "Your journey is confirmed",
            body: `Booking ${payment.booking.reference} is confirmed. Your itinerary is ready in My trips.`,
          },
        });
        await tx.loyaltyAccount.updateMany({
          where: { userId: payment.booking.userId },
          data: { miles: { increment: Math.floor(payment.amount / 100) } },
        });
        return { userId: payment.booking.userId, notification };
      } else {
        await tx.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED" } });
        return null;
      }
    });
    if (result) publishUserNotification(result.userId, result.notification);
  }
  res.json({ received: true });
}
