import type { Prisma, PrismaClient } from "@prisma/client";
import {
  DEFAULT_PAYOUT_PENCE,
  DEFAULT_WINDOW_DAYS,
  SETTING_AUTO,
  SETTING_PAYOUT,
  SETTING_WINDOW,
} from "./constants";
import { prisma } from "./db";

export type Settings = {
  payoutAmountPence: number;
  attributionWindowDays: number;
  autoApproveAffiliates: boolean;
};

type SettingsDb = PrismaClient | Prisma.TransactionClient;

export function parseSettings(map: Record<string, string | undefined>): Settings {
  return {
    payoutAmountPence: parsePence(map[SETTING_PAYOUT], DEFAULT_PAYOUT_PENCE),
    attributionWindowDays: parseWindow(map[SETTING_WINDOW]),
    autoApproveAffiliates: map[SETTING_AUTO] === "true",
  };
}

function parsePence(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0 || value > 1_000_000) return fallback;
  return value;
}

function parseWindow(raw: string | undefined): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 365) return DEFAULT_WINDOW_DAYS;
  return value;
}

export async function getSettings(db: SettingsDb = prisma): Promise<Settings> {
  const rows = await db.setting.findMany();
  const map: Record<string, string> = {};
  for (const row of rows) map[row.key] = row.value;
  return parseSettings(map);
}
