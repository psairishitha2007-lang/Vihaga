import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const chatRouter = Router();
chatRouter.post("/", requireAuth, async (req, res) => {
  const { message, sessionId } = z.object({
    message: z.string().trim().min(1).max(2000),
    sessionId: z.string().uuid(),
  }).parse(req.body);
  const userId = req.auth!.sub;
  await prisma.chatHistory.create({ data: { userId, sessionId, role: "user", content: message } });
  const destinations = ["Tokyo", "Lisbon", "Kyoto", "Marrakech", "Reykjavik"];
  const reply = `I'd love to help you plan that. For a journey that feels a little different, consider ${destinations[new Date().getUTCDay() % destinations.length]}. Share your dates, departure city, and the kind of trip you have in mind, and I can help narrow things down.`;
  await prisma.chatHistory.create({ data: { userId, sessionId, role: "assistant", content: reply } });
  res.json({ reply, sessionId });
});
