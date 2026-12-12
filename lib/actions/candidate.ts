"use server";

import { redirect } from "next/navigation";
import { setCandidateStatus, FunnelError } from "../candidates";
import { prisma } from "../db";
import { baseUrl, requiredEnv } from "../env";
import { sendMail } from "../mail";
import { keyedHash, randomToken } from "../token";
import { currentReferral } from "../tracking";
import { applySchema, fieldErrors, honeypotTripped, profileSchema, type FormState } from "../validators";

async function candidateFromToken(raw: string) {
  if (!raw) return null;
  const accessTokenHash = await keyedHash(raw, requiredEnv("SESSION_SECRET"));
  return prisma.candidate.findUnique({ where: { accessTokenHash } });
}

export async function apply(_prev: FormState, formData: FormData): Promise<FormState> {
  if (honeypotTripped(formData)) return { error: "Something went wrong. Please try again." };

  const parsed = applySchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    location: formData.get("location"),
    experience: formData.get("experience"),
    availability: formData.get("availability"),
    rightToWork: formData.get("rightToWork"),
    consent: formData.get("consent"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const referral = await currentReferral();
  const rawToken = randomToken();
  const accessTokenHash = await keyedHash(rawToken, requiredEnv("SESSION_SECRET"));
  await prisma.candidate.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      location: parsed.data.location,
      experience: parsed.data.experience,
      availability: parsed.data.availability,
      rightToWork: true,
      consentAt: new Date(),
      status: "APPLIED",
      accessTokenHash,
      affiliateId: referral.state === "active" ? referral.affiliateId : null,
      clickId: referral.state === "active" ? referral.clickId : null,
    },
  });

  const link = `${baseUrl()}/onboarding/${rawToken}`;
  try {
    await sendMail(
      parsed.data.email.toLowerCase(),
      "Your Collab Create Financing caller application",
      `We have your application.\n\nContinue onboarding with this private link:\n${link}\n\nThe role is commission-only. You are paid when a deal is closed and the facility is funded, not for hours or for each call. Keep this link. It is how you return to your onboarding steps.`,
    );
  } catch (error) {
    console.error("Mail transport failed", error);
  }

  redirect(`/onboarding/${rawToken}`);
}

async function advance(raw: string, status: string) {
  const candidate = await candidateFromToken(raw);
  if (!candidate) redirect("/apply");
  try {
    await setCandidateStatus(candidate.id, status, "candidate");
  } catch (error) {
    const message = error instanceof FunnelError ? error.message : "That step could not be saved.";
    redirect(`/onboarding/${raw}?error=${encodeURIComponent(message)}`);
  }
  redirect(`/onboarding/${raw}`);
}

export async function markInduction(formData: FormData) {
  await advance(String(formData.get("token") ?? ""), "TRAINING_COMPLETE");
}

export async function acceptAgreement(formData: FormData) {
  if (formData.get("agree") !== "on") {
    const token = String(formData.get("token") ?? "");
    redirect(`/onboarding/${token}?error=${encodeURIComponent("Accept the agreement to continue.")}`);
  }
  await advance(String(formData.get("token") ?? ""), "AGREEMENT_ACCEPTED");
}

export async function completeProfile(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const candidate = await candidateFromToken(token);
  if (!candidate) redirect("/apply");
  const parsed = profileSchema.safeParse({
    regions: formData.get("regions"),
    hoursPerWeek: formData.get("hoursPerWeek"),
    startWhen: formData.get("startWhen"),
  });
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Check the profile fields.";
    redirect(`/onboarding/${token}?error=${encodeURIComponent(message)}`);
  }
  if (candidate.status !== "AGREEMENT_ACCEPTED") {
    redirect(`/onboarding/${token}?error=${encodeURIComponent("Complete the agreement first.")}`);
  }
  await prisma.candidate.update({
    where: { id: candidate.id },
    data: parsed.data,
  });
  await advance(token, "PROFILE_COMPLETE");
}

export async function markCallBooked(formData: FormData) {
  await advance(String(formData.get("token") ?? ""), "CALL_BOOKED");
}

export async function markOnboarded(formData: FormData) {
  await advance(String(formData.get("token") ?? ""), "ONBOARDED");
}
