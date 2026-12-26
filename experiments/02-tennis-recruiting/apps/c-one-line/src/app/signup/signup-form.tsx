"use client";

import { useActionState } from "react";
import { signup } from "@/lib/actions/auth";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";

export function SignupForm({ t }: { t: Dict }) {
  const [state, action] = useActionState(signup, undefined);
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="label">{t.auth.roleQuestion}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["player", "recruiter"] as const).map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 p-3 text-sm has-[:checked]:border-court has-[:checked]:bg-court/5">
              <input type="radio" name="role" value={r} defaultChecked={r === "player"} required />
              {t.role[r]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="display_name">{t.auth.name}</label>
        <input id="display_name" name="display_name" required maxLength={80} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="email">{t.auth.email}</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">{t.auth.password}</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </div>
      <p className="text-xs text-stone-500">{t.auth.minorNote}</p>
      <FormMessage state={state} />
      <SubmitButton className="btn w-full">{t.auth.signupTitle}</SubmitButton>
    </form>
  );
}
