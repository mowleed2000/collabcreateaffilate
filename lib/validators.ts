import { z } from "zod";
import { AVAILABILITY, HOURS, PLATFORMS, STARTS } from "./constants";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
};

export const emptyFormState: FormState = {};

export function fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const emailField = z
  .string()
  .trim()
  .min(3, "Enter an email address.")
  .max(120, "Email is too long.")
  .refine((value) => z.email().safeParse(value).success, "Enter a valid email address.");

function oneOf(values: readonly string[], message: string) {
  return z.string().refine((value) => values.includes(value), message);
}

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Name is too long."),
  email: emailField,
  password: z.string().min(10, "Use at least 10 characters.").max(200, "Password is too long."),
  platform: oneOf(PLATFORMS, "Choose a platform."),
  socialHandles: z.string().trim().min(2, "Add a handle or profile URL.").max(200, "That is too long."),
  recruitmentNote: z
    .string()
    .trim()
    .min(20, "Tell us a little more about how you recruit (at least 20 characters).")
    .max(2000, "Please keep this under 2,000 characters."),
  payoutDetails: z.string().trim().min(2, "Add placeholder payout details.").max(500, "Please keep this under 500 characters."),
  terms: z.literal("on", "Accept the affiliate terms to continue."),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password.").max(200, "Password is too long."),
});

export const forgotSchema = z.object({
  email: emailField,
});

export const resetSchema = z.object({
  token: z.string().min(20, "This reset link is not valid."),
  password: z.string().min(10, "Use at least 10 characters.").max(200, "Password is too long."),
  confirm: z.string().min(1, "Repeat the password."),
});

export const applySchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(60, "First name is too long."),
  lastName: z.string().trim().min(1, "Enter your last name.").max(60, "Last name is too long."),
  email: emailField,
  phone: z
    .string()
    .trim()
    .min(8, "Enter a phone number.")
    .max(30, "Phone number is too long.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 10 && digits <= 15;
    }, "Enter a phone number with 10 to 15 digits."),
  location: z.string().trim().min(2, "Enter a town or city.").max(80, "Location is too long."),
  experience: z
    .string()
    .trim()
    .min(2, "Add a short note. “None yet” is fine.")
    .max(2000, "Please keep this under 2,000 characters."),
  availability: oneOf(AVAILABILITY, "Choose your availability."),
  rightToWork: z.literal("on", "Confirm that you have the right to work in the UK."),
  consent: z.literal("on", "Consent is required so we can consider your application."),
});

export const profileSchema = z.object({
  regions: z.string().trim().min(2, "Say which areas you can call.").max(200, "Please keep this shorter."),
  hoursPerWeek: oneOf(HOURS, "Choose roughly how many hours a week."),
  startWhen: oneOf(STARTS, "Choose when you could start."),
});

export function honeypotTripped(formData: FormData): boolean {
  return String(formData.get("website") ?? "").trim().length > 0;
}
