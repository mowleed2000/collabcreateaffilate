import { readPayload, signPayload } from "./token";

export type SessionPayload = {
  typ: "session";
  sub: string;
  role: "ADMIN" | "AFFILIATE";
  exp: number;
  v: number;
};

export async function sealSession(input: {
  userId: string;
  role: "ADMIN" | "AFFILIATE";
  sessionVersion: number;
  expiresAt: number;
  secret: string;
}): Promise<string> {
  const payload: SessionPayload = {
    typ: "session",
    sub: input.userId,
    role: input.role,
    exp: input.expiresAt,
    v: input.sessionVersion,
  };
  return signPayload(payload, input.secret);
}

export async function openSession(
  token: string | null | undefined,
  secret: string,
  nowSeconds: number,
): Promise<SessionPayload | null> {
  const payload = await readPayload<Partial<SessionPayload>>(token, secret);
  if (!payload || payload.typ !== "session") return null;
  if (payload.role !== "ADMIN" && payload.role !== "AFFILIATE") return null;
  if (typeof payload.sub !== "string" || !payload.sub) return null;
  if (typeof payload.exp !== "number" || payload.exp < nowSeconds) return null;
  if (typeof payload.v !== "number") return null;
  return { typ: "session", sub: payload.sub, role: payload.role, exp: payload.exp, v: payload.v };
}
