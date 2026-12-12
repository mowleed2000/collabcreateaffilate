import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/signup-form";
import { formatGbp } from "@/lib/money";
import { getSession } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Become an affiliate" };

export default async function SignupPage() {
  const session = await getSession();
  if (session?.role === "AFFILIATE") redirect("/dashboard");
  if (session?.role === "ADMIN") redirect("/admin");
  const settings = await getSettings();
  const payout = formatGbp(settings.payoutAmountPence);

  return (
    <div className="wrap page-intro" style={{ maxWidth: "none" }}>
      <div className="split">
        <div>
          <p className="eyebrow">Affiliate signup</p>
          <h1>Earn {payout} per onboarded referral.</h1>
          <p className="lede">
            {settings.autoApproveAffiliates
              ? "Accounts are approved automatically at the moment, so the link works straight away."
              : "New accounts wait for approval. You will see your link immediately, and it starts tracking once Collab Create Financing approves you."}
            {" "}You are paid when a referred person finishes onboarding, not when they click or apply.
          </p>
          <SignupForm payout={payout} />
          <p style={{ marginTop: 16 }}>Already registered? <Link href="/login">Log in</Link></p>
        </div>
        <aside className="rate-card">
          <p className="eyebrow">Per onboarded referral</p>
          <p className="rate">{payout}</p>
          <p>Pending until Collab Create Financing approves it. The amount can change later. A payout keeps the amount in effect on the day onboarding is completed.</p>
        </aside>
      </div>
    </div>
  );
}
