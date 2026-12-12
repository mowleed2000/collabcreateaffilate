"use client";

import { useActionState } from "react";
import { apply } from "@/lib/actions/candidate";
import { AVAILABILITY } from "@/lib/constants";
import { emptyFormState } from "@/lib/validators";

export function ApplyForm() {
  const [state, action, pending] = useActionState(apply, emptyFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate>
      {state.error ? <p className="banner banner-bad" role="alert">{state.error}</p> : null}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="firstName">First name</label>
          <input id="firstName" name="firstName" autoComplete="given-name" required aria-invalid={Boolean(errors.firstName)} />
          {errors.firstName ? <p className="field-error">{errors.firstName}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" name="lastName" autoComplete="family-name" required aria-invalid={Boolean(errors.lastName)} />
          {errors.lastName ? <p className="field-error">{errors.lastName}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} />
          {errors.email ? <p className="field-error">{errors.email}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required aria-invalid={Boolean(errors.phone)} />
          {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="location">Town or city</label>
          <input id="location" name="location" autoComplete="address-level2" required aria-invalid={Boolean(errors.location)} />
          {errors.location ? <p className="field-error">{errors.location}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="availability">Availability</label>
          <select id="availability" name="availability" defaultValue="" required aria-invalid={Boolean(errors.availability)}>
            <option value="" disabled>Choose one</option>
            {AVAILABILITY.map((option) => <option key={option}>{option}</option>)}
          </select>
          {errors.availability ? <p className="field-error">{errors.availability}</p> : null}
        </div>
        <div className="field span-2">
          <label htmlFor="experience">Experience</label>
          <p className="hint">Calling, sales, or recruitment. None yet is fine.</p>
          <textarea id="experience" name="experience" required aria-invalid={Boolean(errors.experience)} />
          {errors.experience ? <p className="field-error">{errors.experience}</p> : null}
        </div>
      </div>
      <div className="check">
        <input id="rightToWork" name="rightToWork" type="checkbox" value="on" required />
        <label htmlFor="rightToWork">I confirm I have the right to work in the UK.</label>
      </div>
      {errors.rightToWork ? <p className="field-error">{errors.rightToWork}</p> : null}
      <div className="check">
        <input id="consent" name="consent" type="checkbox" value="on" required />
        <label htmlFor="consent">I agree to Collab Create Financing storing these details to consider my application and, if I opened an affiliate link in this browser, to attribute it. See the <a href="/privacy">privacy note</a>.</label>
      </div>
      {errors.consent ? <p className="field-error">{errors.consent}</p> : null}
      <button className="button" type="submit" disabled={pending}>{pending ? "Sending" : "Submit application"}</button>
    </form>
  );
}
