"use client";

import { useActionState } from "react";
import { resetPassword } from "@/lib/actions/auth";
import { emptyFormState } from "@/lib/validators";

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, emptyFormState);

  return (
    <form action={action}>
      {state.error ? <p className="banner banner-bad" role="alert">{state.error}</p> : null}
      <input type="hidden" name="token" value={token} />
      <div className="field">
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-invalid={Boolean(state.fieldErrors?.password)} />
        {state.fieldErrors?.password ? <p className="field-error">{state.fieldErrors.password}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="confirm">Repeat password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirm)} />
        {state.fieldErrors?.confirm ? <p className="field-error">{state.fieldErrors.confirm}</p> : null}
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving" : "Update password"}</button>
    </form>
  );
}
