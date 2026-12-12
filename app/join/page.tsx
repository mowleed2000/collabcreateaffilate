import type { Metadata } from "next";
import Link from "next/link";
import { CallerPay } from "@/components/caller-pay";
import { ReferralBanner } from "@/components/referral-banner";
import { getSettings } from "@/lib/settings";
import { currentReferral } from "@/lib/tracking";

export const metadata: Metadata = { title: "Commission-only caller" };

export default async function JoinPage() {
  const [referral, settings] = await Promise.all([currentReferral(), getSettings()]);

  return (
    <div className="wrap">
      <header className="page-intro">
        <p className="eyebrow">The role</p>
        <h1>Commission-only caller</h1>
        <p className="lede">
          A remote role with Collab Create Financing. You contact businesses that may need commercial finance and set conversations for the broker team. Hours are flexible. Training is provided. You are not applying to be an employee.
        </p>
      </header>
      <ReferralBanner state={referral.state} />
      <div className="two" style={{ marginTop: 12 }}>
        <div className="prose">
          <h2>The work</h2>
          <p>You speak with businesses, qualify whether a conversation is worth booking, and hand that conversation to Collab Create Financing. The work is remote. You choose hours within the availability you declare.</p>
          <p>Before you start you read a written induction, accept a partner agreement, complete a short profile, and book then attend a Google Meet onboarding call. Collab Create Financing, or you, can mark the application onboarded once that call has happened.</p>
          <h2 style={{ marginTop: 28 }}>What we ask on the form</h2>
          <ul>
            <li>Name, email, phone, and town or city</li>
            <li>Any calling, sales, or recruitment experience</li>
            <li>When you are available</li>
            <li>Confirmation that you have the right to work in the UK</li>
            <li>Consent to store the application and, where a link was used, to attribute it</li>
          </ul>
          <p>If you opened someone’s link, stay in this browser for {settings.attributionWindowDays} days so the application stays attributed. A different phone or browser will not carry the referral across.</p>
          <div className="actions">
            <Link className="button" href="/apply">Apply</Link>
            <Link className="button button-secondary" href="/join/induction">Read the induction</Link>
          </div>
        </div>
        <CallerPay />
      </div>
    </div>
  );
}
