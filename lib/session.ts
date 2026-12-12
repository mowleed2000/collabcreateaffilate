import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_DAYS } from "./constants";
import { prisma } from "./db";
import { cookiesAreSecure, requiredEnv } from "./env";
import { openSession, sealSession, type SessionPayload } from "./session-token";

export type SessionUser = {
  id: string;
  role: "ADMIN" | "AFFILIATE";
  name: string;
  email: string;
};

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: cookiesAreSecure(),
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function createSessionToken(user: { id: string; role: string; sessionVersion: number }): Promise<string> {
  if (user.role !== "ADMIN" && user.role !== "AFFILIATE") throw new Error("Unknown role.");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DAYS * 24 * 60 * 60;
  return sealSession({
    userId: user.id,
    role: user.role,
    sessionVersion: user.sessionVersion,
    expiresAt,
    secret: requiredEnv("SESSION_SECRET"),
  });
}

export async function readSessionPayload(): Promise<SessionPayload | null> {
  const jar = await cookies();
  return openSession(jar.get(SESSION_COOKIE)?.value, requiredEnv("SESSION_SECRET"), Math.floor(Date.now() / 1000));
}

export async function getSession(): Promise<SessionUser | null> {
  const payload = await readSessionPayload();
  if (!payload) return null;
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.sessionVersion !== payload.v || user.role !== payload.role) return null;
  if (user.role !== "ADMIN" && user.role !== "AFFILIATE") return null;
  return { id: user.id, role: user.role, name: user.name, email: user.email };
}
