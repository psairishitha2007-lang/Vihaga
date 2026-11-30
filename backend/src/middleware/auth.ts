import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";

export type AccessClaims = { sub: string; role: UserRole; type: "access" };
declare global {
  namespace Express {
    interface Request {
      auth?: AccessClaims;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) return next(new AppError(401, "Please sign in to continue", "UNAUTHENTICATED"));
  try {
    const claims = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessClaims;
    if (claims.type !== "access" || !claims.sub) throw new Error("Invalid access token");
    req.auth = claims;
    next();
  } catch {
    next(new AppError(401, "Your session has expired. Please sign in again.", "INVALID_TOKEN"));
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(new AppError(401, "Please sign in to continue", "UNAUTHENTICATED"));
    if (!roles.includes(req.auth.role)) return next(new AppError(403, "You do not have permission to do that", "FORBIDDEN"));
    next();
  };
}
