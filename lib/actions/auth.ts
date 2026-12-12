"use server";

import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "../constants";
import { prisma } from "../db";
import { baseUrl, requiredEnv } from "../env";
import { sendMail } from "../mail";
import { safeNext } from "../redirects";
import { createSessionToken, sessionCookieOptions } from "../session";
import { keyedHash, randomCode, randomToken } from "../token";
import {
  fieldErrors,
  forgotSchema,
  honeypotTripped,
  loginSchema,
  resetSchema,
  signupSchema,
  type FormState,
} from "../validators";
import { getSettings } from "../settings";

async function wasteCompare(password: string) {
  const dummy = await hash("not-a-real-password", 10);
  await compare(password, dummy);
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  if (honeypotTripped(formData)) return { error: "Something went wrong. Please try again." };

  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    platform: formData.get("platform"),
    socialHandles: formData.get("socialHandles"),
    recruitmentNote: formData.get("recruitmentNote"),
    payoutDetails: formData.get("payoutDetails"),
    terms: formData.get("terms"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists. Try logging in." };

  const settings = await getSettings();
  const passwordHash = await hash(parsed.data.password, 10);
  let code = randomCode();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const clash = await prisma.affiliate.findUnique({ where: { code } });
    if (!clash) break;
    code = randomCode();
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name,
      passwordHash,
      role: "AFFILIATE",
      affiliate: {
        create: {
          code,
          status: settings.autoApproveAffiliates ? "APPROVED" : "PENDING",
          platform: parsed.data.platform,
          socialHandles: parsed.data.socialHandles,
          recruitmentNote: parsed.data.recruitmentNote,
          payoutDetails: parsed.data.payoutDetails,
          termsAcceptedAt: new Date(),
        },
      },
    },
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions());
  redirect("/dashboard");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    await wasteCompare(parsed.data.password);
    return { error: "Email or password is not correct." };
  }
  const matches = await compare(parsed.data.password, user.passwordHash);
  if (!matches) return { error: "Email or password is not correct." };

  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions());
  const next = safeNext(String(formData.get("next") ?? ""));
  if (next?.startsWith("/admin") && user.role === "ADMIN") redirect(next);
  if (next?.startsWith("/dashboard") && user.role === "AFFILIATE") redirect(next);
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/");
}

export async function forgotPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (user) {
    const raw = randomToken();
    const tokenHash = await keyedHash(raw, requiredEnv("SESSION_SECRET"));
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.passwordReset.create({ data: { userId: user.id, tokenHash, expiresAt } });
    const link = `${baseUrl()}/reset-password?token=${encodeURIComponent(raw)}`;
    await sendMail(
      user.email,
      "Reset your Collab Create Financing affiliate password",
      `Use this link within one hour to choose a new password:\n\n${link}\n\nIf you did not ask for this, you can ignore the message. The link expires on its own.`,
    );
  }

  return { ok: true };
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  if (parsed.data.password !== parsed.data.confirm) {
    return { fieldErrors: { confirm: "Passwords do not match." } };
  }

  const tokenHash = await keyedHash(parsed.data.token, requiredEnv("SESSION_SECRET"));
  const reset = await prisma.passwordReset.findUnique({ where: { tokenHash } });
  if (!reset || reset.usedAt || reset.expiresAt.getTime() < Date.now()) {
    return { error: "This reset link has expired or already been used. Request a new one." };
  }

  const passwordHash = await hash(parsed.data.password, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: reset.userId },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    }),
    prisma.passwordReset.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
  ]);

  redirect("/login?reset=1");
}
