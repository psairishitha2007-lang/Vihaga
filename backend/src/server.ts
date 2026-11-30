import { createServer } from "node:http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import { attachRealtime } from "./lib/realtime.js";

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: env.WEB_URL, credentials: true },
  transports: ["websocket", "polling"],
});
attachRealtime(io);

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token || typeof token !== "string") return next(new Error("Authentication required"));
  try {
    const claims = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub?: string; type?: string };
    if (claims.type !== "access" || !claims.sub) return next(new Error("Invalid access token"));
    socket.data.userId = claims.sub;
    next();
  } catch {
    next(new Error("Invalid or expired access token"));
  }
});
io.on("connection", (socket) => {
  socket.join(`user:${socket.data.userId as string}`);
  socket.on("flight:subscribe", (flightId: unknown) => {
    if (typeof flightId === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(flightId)) socket.join(`flight:${flightId}`);
  });
  socket.on("flight:unsubscribe", (flightId: unknown) => {
    if (typeof flightId === "string") socket.leave(`flight:${flightId}`);
  });
});

httpServer.listen(env.API_PORT, () => {
  console.info(`VIHAGA API listening on port ${env.API_PORT}`);
});

async function shutdown() {
  io.close();
  httpServer.close();
  await prisma.$disconnect();
}
process.on("SIGTERM", () => void shutdown());
process.on("SIGINT", () => void shutdown());
