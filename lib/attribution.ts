import { ATTR_COOKIE, CLOCK_SKEW_MS, UNIQUE_CLICK_WINDOW_MS } from "./constants";
import { readPayload, signPayload } from "./token";

export { ATTR_COOKIE, UNIQUE_CLICK_WINDOW_MS };

export type Attribution = {
  code: string;
  clickId: string;
  clickedAt: number;
};

type SealedAttribution = Attribution & { typ: "attr" };

export function isWithinWindow(clickedAt: number, now: number, windowDays: number): boolean {
  if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 365) return false;
  if (!Number.isFinite(clickedAt) || !Number.isFinite(now)) return false;
  if (clickedAt > now + CLOCK_SKEW_MS) return false;
  return now - clickedAt <= windowDays * 24 * 60 * 60 * 1000;
}

/**
 * Last-click window restart lives in the cookie timestamp.
 * A hit inside the unique-click window is still recorded, but it should not
 * add another counted click. Comparison is strict: a hit at exactly 30 minutes is new.
 */
export function isDuplicateClick(
  previousClickAt: number | null,
  now: number,
  windowMs = UNIQUE_CLICK_WINDOW_MS,
): boolean {
  if (previousClickAt == null || !Number.isFinite(previousClickAt) || !Number.isFinite(now)) return false;
  const age = now - previousClickAt;
  return age >= 0 && age < windowMs;
}

export async function sealAttribution(attribution: Attribution, secret: string): Promise<string> {
  const payload: SealedAttribution = { typ: "attr", ...attribution };
  return signPayload(payload, secret);
}

export async function openAttribution(
  token: string | null | undefined,
  secret: string,
  now: number,
  windowDays: number,
): Promise<Attribution | null> {
  const payload = await readPayload<Partial<SealedAttribution>>(token, secret);
  if (!payload || payload.typ !== "attr") return null;
  if (typeof payload.code !== "string" || !payload.code) return null;
  if (typeof payload.clickId !== "string" || !payload.clickId) return null;
  if (typeof payload.clickedAt !== "number") return null;
  if (!isWithinWindow(payload.clickedAt, now, windowDays)) return null;
  return { code: payload.code, clickId: payload.clickId, clickedAt: payload.clickedAt };
}
