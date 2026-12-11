import type { NextFunction, Request, Response } from "express";
import session from "express-session";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export function sessionMiddleware() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is required");
  }

  return session({
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  });
}

export function requireAuthenticatedUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (!request.session.userId) {
    response.status(401).json({ error: "Autenticação necessária." });
    return;
  }

  next();
}
