"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";
import { detectLocale, translateMock } from "@/lib/translate";

export async function sendMessage(formData: FormData) {
  const { supabase, user } = await requireViewer(["player", "recruiter"]);
  const to = String(formData.get("recipient_id"));
  const body = String(formData.get("body") ?? "").trim().slice(0, 4000);
  if (!body) redirect(`/messages/${to}?error=message_empty`);

  // 自動翻訳（モック）：本文の言語を判定し、もう一方の言語に訳した文を一緒に保存する
  const source = detectLocale(body);
  const translated = await translateMock(body, source, source === "ja" ? "en" : "ja");

  // 送れるかどうかの最終判定はデータベースの RLS（can_message）が行う
  const { error } = await supabase.from("messages").insert({
    sender_id: user.id,
    recipient_id: to,
    body,
    source_locale: source,
    translated_body: translated,
  });
  if (error) redirect(`/messages/${to}?error=message_rejected`);
  revalidatePath(`/messages/${to}`);
  revalidatePath("/messages");
}
