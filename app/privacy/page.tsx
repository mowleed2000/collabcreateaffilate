import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap page-intro" style={{ maxWidth: "42rem" }}>
      <p className="eyebrow">Placeholder</p>
      <h1>Privacy</h1>
      <div className="prose" style={{ marginTop: 16 }}>
        <p className="banner">This is a placeholder privacy note, not a finished privacy notice. Replace it before collecting real applications.</p>
        <p>Affiliate accounts store a name, email, password hash, platform, handle, a note on how you recruit, and the payout details you type. Candidate applications store the fields on the form, the stage of onboarding, and a private link token stored only as a hash.</p>
        <p>A referral click stores the time, the referring page, UTM tags, and a keyed hash of the IP address and user agent. The raw IP address and raw user agent are not stored. The hash is used to avoid counting the same browser twice inside 30 minutes and to flag unusual bursts. A first-party cookie remembers which affiliate link was opened, for the attribution window set by Collab Create Financing, so a later application can be credited. The cookie is not readable by page scripts.</p>
        <p>Affiliates see a referred person’s first name and last initial, stage, and date. They do not see the email, phone, or full surname. Admins see the application so they can review payouts and fraud flags.</p>
        <p>Contact <a href="mailto:info@collabcreatefinancing.com">info@collabcreatefinancing.com</a> about access or deletion. This demo does not yet have a self-serve erasure flow.</p>
      </div>
    </div>
  );
}
