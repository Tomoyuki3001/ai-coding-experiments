"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";

// 本人確認書類のアップロード（モック）。
// ファイルは非公開のストレージ（本人と管理者だけが読める）に「ユーザーID/ファイル名」で保存し、
// 保存できたらサーバーアクションで「審査中」に進める。
export function IdDocumentUpload({
  userId,
  onUploaded,
}: {
  userId: string;
  onUploaded: (path: string) => Promise<void>;
}) {
  const t = useTranslations("verification");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    if (!file) return;
    setError(null);
    startTransition(async () => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      const path = `${userId}/${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error: upErr } = await supabase.storage.from("id-documents").upload(path, file, { contentType: file.type });
      if (upErr) {
        setError(t("uploadFailed"));
        return;
      }
      await onUploaded(path);
    });
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/png,image/jpeg,application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block text-sm file:mr-3 file:rounded-md file:border-0 file:bg-court-light file:px-3 file:py-2 file:font-semibold file:text-court-dark"
      />
      <p className="text-xs text-neutral-500">{t("uploadNote")}</p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="button" onClick={submit} disabled={!file || pending} className="btn-primary">
        {pending ? "…" : t("submitDocument")}
      </button>
    </div>
  );
}
