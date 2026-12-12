"use client";

import { useActionState } from "react";
import { signup } from "@/lib/actions/auth";
import { PLATFORMS } from "@/lib/constants";
import { emptyFormState } from "@/lib/validators";

export function SignupForm({ payout }: { payout: string }) {
  const [state, action, pending] = useActionState(signup, emptyFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate>
      {state.error ? <p className="banner banner-bad" role="alert">{state.error}</p> : null}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
        {errors.name ? <p id="name-error" className="field-error">{errors.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
        {errors.email ? <p id="email-error" className="field-error">{errors.email}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <p className="hint" id="password-hint">At least 10 characters.</p>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-describedby={errors.password ? "password-error password-hint" : "password-hint"} aria-invalid={Boolean(errors.password)} />
        {errors.password ? <p id="password-error" className="field-error">{errors.password}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="platform">Platform</label>
        <select id="platform" name="platform" defaultValue="" required aria-invalid={Boolean(errors.platform)}>
          <option value="" disabled>Choose one</option>
          {PLATFORMS.map((platform) => <option key={platform}>{platform}</option>)}
        </select>
        {errors.platform ? <p className="field-error">{errors.platform}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="socialHandles">Social handle or profile</label>
        <input id="socialHandles" name="socialHandles" required aria-invalid={Boolean(errors.socialHandles)} />
        {errors.socialHandles ? <p className="field-error">{errors.socialHandles}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="recruitmentNote">How you recruit</label>
        <textarea id="recruitmentNote" name="recruitmentNote" required aria-invalid={Boolean(errors.recruitmentNote)} />
        {errors.recruitmentNote ? <p className="field-error">{errors.recruitmentNote}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="payoutDetails">Payout details</label>
        <p className="hint">A placeholder for where an approved payout should be sent. Do not enter a real account number until Collab Create Financing confirms the payment method. Nothing here is sent to a bank.</p>
        <textarea id="payoutDetails" name="payoutDetails" required placeholder="Example: PayPal name@example.com" aria-invalid={Boolean(errors.payoutDetails)} />
        {errors.payoutDetails ? <p className="field-error">{errors.payoutDetails}</p> : null}
      </div>
      <div className="check">
        <input id="terms" name="terms" type="checkbox" value="on" required aria-invalid={Boolean(errors.terms)} />
        <label htmlFor="terms">I accept the <a href="/affiliate-terms">affiliate terms</a>. I understand affiliates are independent and that {payout} is paid per onboarded referral only after approval.</label>
      </div>
      {errors.terms ? <p className="field-error">{errors.terms}</p> : null}
      <button className="button" type="submit" disabled={pending}>{pending ? "Creating account" : "Create account"}</button>
    </form>
  );
}
