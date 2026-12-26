"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions/auth";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";

export function LoginForm({ t }: { t: Dict }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label className="label" htmlFor="email">{t.auth.email}</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">{t.auth.password}</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn w-full">{t.auth.loginTitle}</SubmitButton>
    </form>
  );
}
