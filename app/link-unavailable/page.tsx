import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Link unavailable" };

export default function LinkUnavailablePage() {
  return (
    <div className="wrap page-intro">
      <p className="eyebrow">Referral link</p>
      <h1>This link is not active.</h1>
      <p className="lede">It may be mistyped, or the affiliate may still be waiting for approval or has been suspended. You can still read the role and apply without a referral.</p>
      <div className="actions">
        <Link className="button" href="/join">Read the role</Link>
        <Link className="button button-secondary" href="/apply">Apply without a referral</Link>
      </div>
    </div>
  );
}
