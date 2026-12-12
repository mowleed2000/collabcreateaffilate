"use client";

import { useActionState } from "react";
import { forgotPassword } from "@/lib/actions/auth";
import { emptyFormState } from "@/lib/validators";

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, emptyFormState);

  if (state.ok) {
    return (
      <p className="banner" role="status">
        If an account exists for that email, a reset link has been issued. In this demo the message is written to the server console, to data/mail.log, and to Admin → Message log. It is not sent through a real inbox yet.
      </p>
    );
  }

  return (
    <form action={action}>
      {state.error ? <p className="banner banner-bad" role="alert">{state.error}</p> : null}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.fieldErrors?.email)} />
        {state.fieldErrors?.email ? <p className="field-error">{state.fieldErrors.email}</p> : null}
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Sending" : "Send reset link"}</button>
    </form>
  );
}
