import type { Metadata } from "next";
import Link from "next/link";
import { acceptAgreement, completeProfile, markCallBooked, markInduction, markOnboarded } from "@/lib/actions/candidate";
import { HOURS, STARTS } from "@/lib/constants";
import { requiredEnv } from "@/lib/env";
import { statusRank } from "@/lib/funnel";
import { prisma } from "@/lib/db";
import { keyedHash } from "@/lib/token";

export const metadata: Metadata = {
  title: "Onboarding",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

const steps = [
  { status: "TRAINING_COMPLETE", title: "Read the induction" },
  { status: "AGREEMENT_ACCEPTED", title: "Accept the partner agreement" },
  { status: "PROFILE_COMPLETE", title: "Complete your profile" },
  { status: "CALL_BOOKED", title: "Book the onboarding call" },
  { status: "ONBOARDED", title: "Attend, then mark onboarding complete" },
] as const;

function stepState(current: string, stepStatus: string): "done" | "now" | "later" {
  if (current === "REJECTED" || current === "WITHDRAWN") return "later";
  const currentRank = statusRank(current);
  const step = statusRank(stepStatus);
  if (currentRank >= step) return "done";
  if (currentRank === step - 1) return "now";
  return "later";
}

export default async function OnboardingPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const accessTokenHash = await keyedHash(token, requiredEnv("SESSION_SECRET"));
  const candidate = await prisma.candidate.findUnique({ where: { accessTokenHash } });

  if (!candidate) {
    return (
      <div className="wrap page-intro">
        <h1>This onboarding link is not valid.</h1>
        <p className="lede">Apply again and a new private link will be issued. Keep that link. It is how you return.</p>
        <div className="actions"><Link className="button" href="/apply">Apply</Link></div>
      </div>
    );
  }

  const closed = candidate.status === "REJECTED" || candidate.status === "WITHDRAWN";

  return (
    <div className="wrap page-intro" style={{ maxWidth: "46rem" }}>
      <p className="eyebrow">Onboarding</p>
      <h1>{candidate.firstName}, your application is in.</h1>
      <p className="lede">Work through the steps in order. Collab Create Financing can also move the stage, including to onboarded, after the call.</p>
      {query.error ? <p className="banner banner-bad" role="alert">{query.error}</p> : null}
      {closed ? <p className="banner">This application is {candidate.status === "REJECTED" ? "closed" : "withdrawn"}. There is nothing further to complete here.</p> : null}
      {candidate.status === "ONBOARDED" ? (
        <p className="banner" role="status">You are marked onboarded. If an affiliate referred you, their payout is raised separately and stays pending until Collab Create Financing reviews it. Your own commission, if any, still depends on closed and funded deals.</p>
      ) : null}
      <ol className="checklist">
        {steps.map((step) => {
          const state = stepState(candidate.status, step.status);
          return (
            <li key={step.status} className={state}>
              <p className="step-label">{state === "done" ? "Done" : state === "now" ? "Now" : "Later"}</p>
              <h2>{step.title}</h2>
              {step.status === "TRAINING_COMPLETE" && state === "now" ? (
                <form action={markInduction}>
                  <input type="hidden" name="token" value={token} />
                  <p style={{ margin: "8px 0" }}><Link href="/join/induction">Read the induction</Link>, then confirm.</p>
                  <button className="button" type="submit">I have read the induction</button>
                </form>
              ) : null}
              {step.status === "AGREEMENT_ACCEPTED" && state === "now" ? (
                <form action={acceptAgreement}>
                  <input type="hidden" name="token" value={token} />
                  <div className="agreement">
                    <p><strong>Placeholder — not a legal agreement.</strong> Replace this with a solicitor-reviewed partner agreement before launch.</p>
                    <p>You would work with Collab Create Financing as an independent commission-only caller, not as an employee. Commission is paid only when a deal is closed and the facility is funded. No salary is payable. You would keep business information confidential, describe the role honestly, and confirm you have the right to work in the UK. Collab Create Financing could end the arrangement if the work is misrepresented.</p>
                  </div>
                  <div className="check">
                    <input id="agree" name="agree" type="checkbox" value="on" />
                    <label htmlFor="agree">I have read this placeholder and I understand a real agreement must replace it.</label>
                  </div>
                  <button className="button" type="submit">Accept and continue</button>
                </form>
              ) : null}
              {step.status === "PROFILE_COMPLETE" && state === "now" ? (
                <form action={completeProfile}>
                  <input type="hidden" name="token" value={token} />
                  <div className="field">
                    <label htmlFor="regions">Areas you can call</label>
                    <input id="regions" name="regions" required />
                  </div>
                  <div className="field">
                    <label htmlFor="hoursPerWeek">Hours a week</label>
                    <select id="hoursPerWeek" name="hoursPerWeek" defaultValue={HOURS[1]}>
                      {HOURS.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="startWhen">When you could start</label>
                    <select id="startWhen" name="startWhen" defaultValue={STARTS[0]}>
                      {STARTS.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </div>
                  <button className="button" type="submit">Save profile</button>
                </form>
              ) : null}
              {step.status === "CALL_BOOKED" && state === "now" ? (
                <form action={markCallBooked}>
                  <input type="hidden" name="token" value={token} />
                  <p style={{ margin: "8px 0" }}>Collab Create Financing will send a Google Meet link to the email you applied with. This demo does not connect to Google Calendar. Confirm once you have a time booked.</p>
                  <button className="button" type="submit">I have booked the call</button>
                </form>
              ) : null}
              {step.status === "ONBOARDED" && state === "now" ? (
                <form action={markOnboarded}>
                  <input type="hidden" name="token" value={token} />
                  <p style={{ margin: "8px 0" }}>After you have attended the Meet call, mark onboarding complete. An admin can do this instead if you leave it.</p>
                  <button className="button" type="submit">I attended — mark me onboarded</button>
                </form>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
