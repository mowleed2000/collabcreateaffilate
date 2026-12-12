import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const params = await searchParams;
  const token = params.token ?? "";

  return (
    <div className="wrap page-intro">
      <p className="eyebrow">Password reset</p>
      <h1>Choose a new password</h1>
      {token ? <ResetForm token={token} /> : <p className="banner banner-bad">This page needs the token from the reset message.</p>}
      <p style={{ marginTop: 16 }}><Link href="/forgot-password">Request a new link</Link></p>
    </div>
  );
}
