"use server";

import { redirect } from "next/navigation";
import { FunnelError, setCandidateStatus } from "../candidates";
import { AFFILIATE_STATUSES, CANDIDATE_STATUSES, SETTING_AUTO, SETTING_PAYOUT, SETTING_WINDOW } from "../constants";
import { prisma } from "../db";
import { isCandidateStatus } from "../funnel";
import { requireAdmin } from "../guards";
import { poundsToPence } from "../money";

function back(path: string, params: Record<string, string>): never {
  const search = new URLSearchParams(params);
  redirect(`${path}?${search.toString()}`);
}

export async function setAffiliateStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!(AFFILIATE_STATUSES as readonly string[]).includes(status)) {
    back("/admin/affiliates", { error: "Unknown status." });
  }
  await prisma.affiliate.update({ where: { id }, data: { status } });
  redirect("/admin/affiliates");
}

export async function adminSetStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!isCandidateStatus(status) || !(CANDIDATE_STATUSES as readonly string[]).includes(status)) {
    back("/admin/candidates", { error: "Unknown stage." });
  }
  try {
    await setCandidateStatus(id, status, "admin");
  } catch (error) {
    const message = error instanceof FunnelError ? error.message : "Could not update that candidate.";
    back("/admin/candidates", { error: message });
  }
  redirect("/admin/candidates?updated=1");
}

export async function reviewPayout(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 1000);
  const payout = await prisma.payout.findUnique({ where: { id } });
  if (!payout) back("/admin/payouts", { error: "Payout not found." });

  const now = new Date();
  if (intent === "approve") {
    if (payout.status !== "PENDING") back("/admin/payouts", { error: "Only a pending payout can be approved." });
    await prisma.payout.update({ where: { id }, data: { status: "APPROVED", notes, reviewedAt: now } });
  } else if (intent === "reject") {
    if (payout.status !== "PENDING" && payout.status !== "APPROVED") {
      back("/admin/payouts", { error: "That payout can no longer be rejected." });
    }
    if (notes.length < 3) back("/admin/payouts", { error: "Add a short note when you reject a payout." });
    await prisma.payout.update({ where: { id }, data: { status: "REJECTED", notes, reviewedAt: now } });
  } else if (intent === "pay") {
    if (payout.status !== "APPROVED") {
      back("/admin/payouts", { error: "Approve a payout before marking it paid." });
    }
    await prisma.payout.update({
      where: { id },
      data: { status: "PAID", notes: notes || payout.notes, paidAt: now, reviewedAt: payout.reviewedAt ?? now },
    });
  } else {
    back("/admin/payouts", { error: "Unknown action." });
  }
  redirect("/admin/payouts");
}

export async function bulkApprove(formData: FormData) {
  await requireAdmin();
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  if (ids.length === 0) back("/admin/payouts", { error: "Select at least one pending payout." });
  const result = await prisma.payout.updateMany({
    where: { id: { in: ids }, status: "PENDING" },
    data: { status: "APPROVED", reviewedAt: new Date() },
  });
  redirect(`/admin/payouts?approved=${result.count}`);
}

export async function updateSettings(formData: FormData) {
  await requireAdmin();
  const payout = poundsToPence(String(formData.get("payout") ?? ""));
  const windowDays = Number(String(formData.get("windowDays") ?? ""));
  const autoApprove = formData.get("autoApprove") === "on";
  if (payout == null) back("/admin/settings", { error: "Enter a payout in pounds, such as 10 or 10.50." });
  if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 365) {
    back("/admin/settings", { error: "Attribution window must be a whole number from 1 to 365." });
  }

  await prisma.$transaction([
    prisma.setting.upsert({ where: { key: SETTING_PAYOUT }, update: { value: String(payout) }, create: { key: SETTING_PAYOUT, value: String(payout) } }),
    prisma.setting.upsert({
      where: { key: SETTING_WINDOW },
      update: { value: String(windowDays) },
      create: { key: SETTING_WINDOW, value: String(windowDays) },
    }),
    prisma.setting.upsert({
      where: { key: SETTING_AUTO },
      update: { value: autoApprove ? "true" : "false" },
      create: { key: SETTING_AUTO, value: autoApprove ? "true" : "false" },
    }),
  ]);
  redirect("/admin/settings?saved=1");
}
