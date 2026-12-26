"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage } from "@/lib/actions/messages";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";

export function Composer({ t, conversationId }: { t: Dict; conversationId: string }) {
  const [state, action] = useActionState(sendMessage, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="card sticky bottom-4 space-y-2">
      <input type="hidden" name="conversation_id" value={conversationId} />
      <textarea name="body" required maxLength={4000} rows={3} placeholder={t.messages.placeholder} aria-label={t.messages.placeholder} className="input" />
      <div className="flex items-center justify-between gap-3">
        <FormMessage state={state} />
        <SubmitButton className="btn ml-auto">{t.common.send}</SubmitButton>
      </div>
    </form>
  );
}
