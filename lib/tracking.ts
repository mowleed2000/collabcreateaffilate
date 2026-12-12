import { cookies } from "next/headers";
import { ATTR_COOKIE } from "./constants";
import { prisma } from "./db";
import { cookiesAreSecure, requiredEnv } from "./env";
import { clip } from "./format";
import { isDuplicateClick, openAttribution, sealAttribution } from "./attribution";
import { keyedHash } from "./token";
import { getSettings } from "./settings";
import { clientIp } from "./request";

export async function trackReferral(request: Request, rawCode: string): Promise<{ ok: false } | { ok: true; token: string; maxAge: number }> {
  const code = rawCode.trim().toLowerCase();
  const affiliate = await prisma.affiliate.findUnique({ where: { code } });
  if (!affiliate || affiliate.status !== "APPROVED") return { ok: false };

  const settings = await getSettings();
  const salt = requiredEnv("IP_HASH_SALT");
  const ipHash = await keyedHash(clientIp(request), salt);
  const uaHash = await keyedHash(request.headers.get("user-agent") || "unknown", salt);
  const now = new Date();
  const previous = await prisma.click.findFirst({
    where: { affiliateId: affiliate.id, ipHash, uaHash, duplicate: false },
    orderBy: { createdAt: "desc" },
  });
  const duplicate = isDuplicateClick(previous?.createdAt.getTime() ?? null, now.getTime());
  const url = new URL(request.url);
  const created = await prisma.click.create({
    data: {
      affiliateId: affiliate.id,
      referrer: clip(request.headers.get("referer"), 500),
      utmSource: clip(url.searchParams.get("utm_source"), 120),
      utmMedium: clip(url.searchParams.get("utm_medium"), 120),
      utmCampaign: clip(url.searchParams.get("utm_campaign"), 120),
      utmTerm: clip(url.searchParams.get("utm_term"), 120),
      utmContent: clip(url.searchParams.get("utm_content"), 120),
      ipHash,
      uaHash,
      duplicate,
    },
  });

  const token = await sealAttribution(
    {
      code: affiliate.code,
      clickId: duplicate && previous ? previous.id : created.id,
      clickedAt: now.getTime(),
    },
    requiredEnv("SESSION_SECRET"),
  );

  return { ok: true, token, maxAge: settings.attributionWindowDays * 24 * 60 * 60 };
}

export type ReferralState =
  | { state: "none" }
  | { state: "inactive" }
  | { state: "active"; affiliateId: string; clickId: string | null };

export async function currentReferral(): Promise<ReferralState> {
  const jar = await cookies();
  const settings = await getSettings();
  const attribution = await openAttribution(
    jar.get(ATTR_COOKIE)?.value,
    requiredEnv("SESSION_SECRET"),
    Date.now(),
    settings.attributionWindowDays,
  );
  if (!attribution) return { state: "none" };

  const affiliate = await prisma.affiliate.findUnique({ where: { code: attribution.code } });
  if (!affiliate || affiliate.status !== "APPROVED") return { state: "inactive" };

  const click = await prisma.click.findFirst({
    where: { id: attribution.clickId, affiliateId: affiliate.id },
    select: { id: true },
  });
  return { state: "active", affiliateId: affiliate.id, clickId: click?.id ?? null };
}

export function attributionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: cookiesAreSecure(),
    path: "/",
    maxAge,
  };
}
