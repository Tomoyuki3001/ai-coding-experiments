"use client";

import { useActionState } from "react";
import { reportUser } from "@/lib/actions/social";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";

export function ReportForm({ t, targetId }: { t: Dict; targetId: string }) {
  const [state, action] = useActionState(reportUser, undefined);
  return (
    <details className="rounded-lg border border-stone-200 bg-white p-3 text-sm">
      <summary className="cursor-pointer text-stone-500">{t.profile.report}</summary>
      {state?.ok ? (
        <p className="mt-2 text-court">{t.profile.reported}</p>
      ) : (
        <form action={action} className="mt-2 space-y-2">
          <input type="hidden" name="target_id" value={targetId} />
          <label className="label" htmlFor="reason">{t.profile.reportReason}</label>
          <textarea id="reason" name="reason" required maxLength={1000} rows={3} className="input" />
          <FormMessage state={state} />
          <SubmitButton className="btn-ghost w-full">{t.profile.report}</SubmitButton>
        </form>
      )}
    </details>
  );
}
