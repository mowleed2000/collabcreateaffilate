import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { formatGbp } from "@/lib/money";

export const metadata: Metadata = { title: "Affiliate programme" };

export default async function HomePage() {
  const settings = await getSettings();
  const payout = formatGbp(settings.payoutAmountPence);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Affiliate programme</p>
            <h1>Refer a caller. Earn {payout} when they finish onboarding.</h1>
            <p className="lede">
              For recruiters and people who already make recruitment content. Share one link. Collab Create Financing pays {payout} when the person you referred completes onboarding as a commission-only caller. Clicks and unfinished applications do not earn.
            </p>
            <div className="actions">
              <Link className="button" href="/signup">Become an affiliate</Link>
              <Link className="button button-secondary" href="/join">Read the role</Link>
            </div>
          </div>
          <aside className="rate-card" aria-label={`${payout} per onboarded referral`}>
            <p className="eyebrow">Per onboarded referral</p>
            <p className="rate">{payout}</p>
            <p>
              This figure is the live programme setting. It is created as pending when onboarding is marked complete, at the amount in effect that day, and it is paid only after Collab Create Financing approves it.
            </p>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>How it works</h2>
          <ol className="steps">
            <li>
              <span className="num">01</span>
              <h3>Join</h3>
              <p>
                {settings.autoApproveAffiliates
                  ? "New affiliates are approved automatically at the moment. Collab Create Financing can switch that off."
                  : "Collab Create Financing reviews new affiliates before a link goes live."}
              </p>
            </li>
            <li>
              <span className="num">02</span>
              <h3>Share</h3>
              <p>Your link is /r/ and a private code. A click is remembered in this browser for {settings.attributionWindowDays} days. The latest link clicked is the one that is credited.</p>
            </li>
            <li>
              <span className="num">03</span>
              <h3>They onboard</h3>
              <p>The person applies, reads the induction, accepts the partner agreement, completes a profile, and attends a Google Meet onboarding call.</p>
            </li>
            <li>
              <span className="num">04</span>
              <h3>You are reviewed</h3>
              <p>A payout of {payout} is raised as pending. Collab Create Financing approves, rejects, or marks it paid. You are not paid for the post itself.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <div className="prose">
            <h2>The role you would be recruiting</h2>
            <p>
              A commission-only caller. Remote, with flexible hours, and with training provided. They are paid when a deal they helped bring in is closed and the facility is funded. There is no salary. Do not promise what someone will earn. The role page states this in full.
            </p>
            <p><Link href="/join">Read the role before you share it</Link></p>
          </div>
          <div className="prose">
            <h2>What does not earn {payout}</h2>
            <ul>
              <li>A click</li>
              <li>An application that stops before onboarding</li>
              <li>Someone who did not use your link, in the same browser, within {settings.attributionWindowDays} days</li>
              <li>A referral Collab Create Financing rejects under the affiliate terms</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose">
          <h2>You stay independent</h2>
          <p>
            An affiliate is not an employee of Collab Create Financing and is not paid for time or for posts. The only programme payment is the referral payout above, and only after onboarding and approval. Payouts are subject to the affiliate terms.
          </p>
          <div className="actions">
            <Link className="button" href="/signup">Create an affiliate account</Link>
          </div>
        </div>
      </section>
    </>
  );
}
