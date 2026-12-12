import type { Metadata } from "next";
import { formatGbp } from "@/lib/money";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Affiliate terms" };

export default async function AffiliateTermsPage() {
  const settings = await getSettings();
  const payout = formatGbp(settings.payoutAmountPence);

  return (
    <div className="wrap page-intro" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">Placeholder</p>
      <h1>Affiliate terms</h1>
      <div className="prose" style={{ marginTop: 16 }}>
        <p className="banner">Placeholder terms for a solicitor to replace. They describe how this demo behaves. They are not a finished contract.</p>
        <p>You are an independent affiliate, not an employee, worker, or partner of Collab Create Financing. You are not paid for posts, time, or clicks.</p>
        <p>The current payout is {payout} for each referred person who completes onboarding as a commission-only caller. That figure is an admin setting and can change. A payout uses the amount in effect when onboarding is marked complete. It is created as pending. Collab Create Financing may approve it, reject it with a note, or later mark an approved payout paid.</p>
        <p>Collab Create Financing may reject a payout for a self-referral, a duplicate application, a suspended affiliate, or any referral that does not meet these terms. Attribution uses the last affiliate link opened in the same browser, within {settings.attributionWindowDays} days.</p>
        <p>Do not describe the caller role as salaried, and do not promise what a caller will earn. Payouts are subject to these terms.</p>
        <p>Questions: <a href="mailto:info@collabcreatefinancing.com">info@collabcreatefinancing.com</a>.</p>
      </div>
    </div>
  );
}
