import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function accessToken(user: { id: string; role: UserRole }) {
  return jwt.sign({ sub: user.id, role: user.role, type: "access" }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions["expiresIn"] });
}

async function createSession(user: { id: string; role: UserRole }) {
  const refreshToken = randomBytes(48).toString("base64url");
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 86_400_000);
  await prisma.refreshToken.create({ data: { userId: user.id, tokenHash: hashToken(refreshToken), expiresAt } });
  return { accessToken: accessToken(user), refreshToken, expiresAt };
}

export async function register(input: { email: string; password: string; firstName: string; lastName: string }) {
  const email = input.email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    throw new AppError(409, "An account with this email already exists", "EMAIL_IN_USE");
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, firstName: input.firstName.trim(), lastName: input.lastName.trim() },
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });
  return { user, session: await createSession(user) };
}

export async function login(emailInput: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: emailInput.trim().toLowerCase() } });
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "Email or password is incorrect", "INVALID_CREDENTIALS");
  }
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return { user: safeUser, session: await createSession(user) };
}

export async function rotateRefreshToken(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
    if (stored && !stored.revokedAt) await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    throw new AppError(401, "Your session has expired. Please sign in again.", "INVALID_REFRESH_TOKEN");
  }
  const session = await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({ where: { id: stored.id, revokedAt: null }, data: { revokedAt: new Date() } });
    if (revoked.count !== 1) throw new AppError(401, "This session is no longer valid", "INVALID_REFRESH_TOKEN");
    const token = randomBytes(48).toString("base64url");
    const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 86_400_000);
    await tx.refreshToken.create({ data: { userId: stored.userId, tokenHash: hashToken(token), expiresAt } });
    return { accessToken: accessToken(stored.user), refreshToken: token, expiresAt };
  });
  return session;
}

export async function revokeRefreshToken(rawToken: string) {
  await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(rawToken), revokedAt: null }, data: { revokedAt: new Date() } });
}
