import type { Server } from "socket.io";

let io: Server | undefined;
export function attachRealtime(server: Server) {
  io = server;
}
export function publishFlightStatus(flightId: string, update: { id: string; status: string; flightNumber: string }) {
  io?.to(`flight:${flightId}`).emit("flight:status", update);
}
export function publishUserNotification(userId: string, notification: { id: string; title: string; body: string; createdAt: Date }) {
  io?.to(`user:${userId}`).emit("notification:new", notification);
}
export function publishSeatUpdate(flightId: string, seatId: string, isAvailable: boolean) {
  io?.to(`flight:${flightId}`).emit("seat:availability", { flightId, seatId, isAvailable });
}
