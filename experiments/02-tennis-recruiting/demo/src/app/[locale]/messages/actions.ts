"use server";

import { redirect } from "@/i18n/navigation";
import { str } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { detectLang, translate } from "@/lib/translate";

// 会話を開く（なければ作る）。リクルーターから作れるかは RLS が判定する
export async function startConversation(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });

  const playerId = str(form, "player_id") || user.id;
  const recruiterId = str(form, "recruiter_id") || user.id;
  const backPath = str(form, "player_id") ? `/players/${playerId}` : "/messages";

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("player_id", playerId)
    .eq("recruiter_id", recruiterId)
    .maybeSingle();
  if (existing) return redirect({ href: `/messages/${existing.id}`, locale });

  const { data, error } = await supabase
    .from("conversations")
    .insert({ player_id: playerId, recruiter_id: recruiterId })
    .select("id")
    .single();
  if (error || !data) return redirect({ href: `${backPath}?error=not_allowed`, locale });
  redirect({ href: `/messages/${data.id}`, locale });
}

// メッセージ送信。翻訳はモック。送れるかどうかは RLS が判定する
export async function sendMessage(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const conversationId = str(form, "conversation_id");
  const body = str(form, "body");
  if (!body || body.length > 4000) return redirect({ href: `/messages/${conversationId}?error=invalid_input`, locale });

  const lang = detectLang(body);
  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    body,
    body_lang: lang,
    translated_body: await translate(body, lang),
  });
  if (error) return redirect({ href: `/messages/${conversationId}?error=not_allowed`, locale });
  redirect({ href: `/messages/${conversationId}`, locale });
}
