import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <div className="wrap page-intro" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">Placeholder</p>
      <h1>Terms of use</h1>
      <div className="prose" style={{ marginTop: 16 }}>
        <p className="banner">This is not a legal agreement. A solicitor should replace it before the site is used for real applications or payouts.</p>
        <p>This site describes an affiliate programme and a commission-only caller role for Collab Create Financing. Using it does not create an employment contract. Information on the role page is a description of how the work is paid, not an offer of earnings.</p>
        <p>Questions: <a href="mailto:info@collabcreatefinancing.com">info@collabcreatefinancing.com</a>.</p>
      </div>
    </div>
  );
}
