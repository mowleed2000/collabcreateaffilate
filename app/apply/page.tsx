import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";
import { CallerPay } from "@/components/caller-pay";
import { ReferralBanner } from "@/components/referral-banner";
import { currentReferral } from "@/lib/tracking";

export const metadata: Metadata = { title: "Apply" };

export default async function ApplyPage() {
  const referral = await currentReferral();

  return (
    <div className="wrap">
      <header className="page-intro">
        <p className="eyebrow">Application</p>
        <h1>Apply as a commission-only caller.</h1>
        <p className="lede">Commission only. Paid when a deal is closed and funded. No salary, and no payment per call.</p>
      </header>
      <ReferralBanner state={referral.state} />
      <div className="split">
        <ApplyForm />
        <CallerPay />
      </div>
    </div>
  );
}
