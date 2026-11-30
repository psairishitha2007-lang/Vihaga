import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { login, register, revokeRefreshToken, rotateRefreshToken } from "../services/auth.service.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import { env } from "../config/env.js";

const refreshCookie = "vihaga_refresh";
function issueSessionCookie(res: Response, token: string) {
  res.cookie(refreshCookie, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
    maxAge: env.JWT_REFRESH_TTL_DAYS * 86_400_000,
  });
}
function clientSession(token: string, refreshToken: string, expiresAt: Date, mobile: boolean) {
  return mobile ? { accessToken: token, refreshToken, expiresAt } : { accessToken: token, expiresAt };
}

const registerSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(12).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(128) });

export async function registerController(req: Request, res: Response) {
  const body = registerSchema.parse(req.body);
  const result = await register(body);
  issueSessionCookie(res, result.session.refreshToken);
  res.status(201).json({
    user: result.user,
    session: clientSession(result.session.accessToken, result.session.refreshToken, result.session.expiresAt, req.get("x-client-type") === "mobile"),
  });
}
export async function loginController(req: Request, res: Response) {
  const body = loginSchema.parse(req.body);
  const result = await login(body.email, body.password);
  issueSessionCookie(res, result.session.refreshToken);
  res.json({
    user: result.user,
    session: clientSession(result.session.accessToken, result.session.refreshToken, result.session.expiresAt, req.get("x-client-type") === "mobile"),
  });
}
export async function refreshController(req: Request, res: Response) {
  const mobile = req.get("x-client-type") === "mobile";
  const token = z.string().min(32).parse(mobile ? req.body.refreshToken : req.cookies?.[refreshCookie]);
  const session = await rotateRefreshToken(token);
  issueSessionCookie(res, session.refreshToken);
  const user = await prisma.user.findUnique({
    where: { id: z.object({ sub: z.string() }).parse(jwt.decode(session.accessToken)).sub },
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });
  res.json({ user, session: clientSession(session.accessToken, session.refreshToken, session.expiresAt, mobile) });
}
export async function logoutController(req: Request, res: Response) {
  const mobile = req.get("x-client-type") === "mobile";
  const token = z.string().min(32).parse(mobile ? req.body.refreshToken : req.cookies?.[refreshCookie]);
  await revokeRefreshToken(token);
  res.clearCookie(refreshCookie, { httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax", path: "/api/v1/auth" });
  res.status(204).end();
}
export async function meController(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.auth!.sub },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, emailVerifiedAt: true, createdAt: true },
  });
  if (!user) throw new AppError(404, "Account not found", "USER_NOT_FOUND");
  res.json({ user });
}
