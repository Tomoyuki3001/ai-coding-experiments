"use client";

import { useActionState, useEffect, useRef } from "react";
import { createPost } from "@/lib/actions/social";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";

export function PostForm({ t }: { t: Dict }) {
  const [state, action] = useActionState(createPost, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="card space-y-3">
      <textarea name="body" required maxLength={2000} rows={3} placeholder={t.feed.placeholder} className="input" aria-label={t.feed.placeholder} />
      <div className="flex gap-3">
        <input name="video_url" type="url" placeholder={t.feed.videoOptional} className="input" aria-label={t.feed.videoOptional} />
        <SubmitButton>{t.feed.post}</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
