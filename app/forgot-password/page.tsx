import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/forgot-form";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPage() {
  return (
    <div className="wrap page-intro">
      <p className="eyebrow">Password reset</p>
      <h1>Send a reset link</h1>
      <p className="lede">We will not say whether the email is registered. The link in this demo is written to the message log, not to a live inbox.</p>
      <ForgotForm />
      <p style={{ marginTop: 16 }}><Link href="/login">Back to log in</Link></p>
    </div>
  );
}
