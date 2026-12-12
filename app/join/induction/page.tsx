import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Induction" };

export default function InductionPage() {
  return (
    <div className="wrap page-intro" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">Induction</p>
      <h1>Read this before you start calling.</h1>
      <div className="prose" style={{ marginTop: 18 }}>
        <p className="banner">This is the written induction. A recording can replace it later. Confirming you have read this page is the onboarding step.</p>
        <h2>What the role is</h2>
        <p>You introduce businesses to a conversation about commercial finance. You do not approve credit, quote a rate, or tell someone they will be funded. Collab Create Financing is a broker, not a lender. If a conversation is worth having, you book it and the broker team takes it from there.</p>
        <h2>How you are paid</h2>
        <p>Commission only, and only when a deal is closed and the facility is funded. There is no wage for time spent calling, and no fee just because a meeting happened. Some weeks will pay nothing. The partner agreement, not this page, will set the commission. Do not invent a number for yourself or for anyone you speak to.</p>
        <h2>How to describe the work</h2>
        <p>Say that it is commission-only, remote, and flexible, and that training is an induction plus an onboarding call. Do not say it is a job with a salary, a guaranteed income, or “easy money”.</p>
        <h2>Right to work and conduct</h2>
        <p>You need the right to work in the UK. Do not collect someone’s documents over a personal phone. Do not share a business’s details outside Collab Create Financing. If you are unsure whether a claim is fair, leave it out.</p>
        <p><Link href="/apply">Apply</Link> or return to your onboarding link to mark this step complete.</p>
      </div>
    </div>
  );
}
