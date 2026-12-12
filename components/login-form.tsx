"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions/auth";
import { emptyFormState } from "@/lib/validators";

export function LoginForm({ next, reset }: { next?: string; reset?: boolean }) {
  const [state, action, pending] = useActionState(login, emptyFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action}>
      {reset ? <p className="banner" role="status">Password updated. Log in with the new one.</p> : null}
      {state.error ? <p className="banner banner-bad" role="alert">{state.error}</p> : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required aria-invalid={Boolean(errors.email)} />
        {errors.email ? <p className="field-error">{errors.email}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={Boolean(errors.password)} />
        {errors.password ? <p className="field-error">{errors.password}</p> : null}
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Checking" : "Log in"}</button>
    </form>
  );
}
