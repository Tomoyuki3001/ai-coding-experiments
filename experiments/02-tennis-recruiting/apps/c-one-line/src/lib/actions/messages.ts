"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { detectLang, translate } from "@/lib/translate";
import type { ActionState } from "./types";

const schema = z.object({
  conversation_id: z.guid(),
  body: z.string().trim().min(1).max(4000),
});

export async function sendMessage(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const { supabase, profile } = await requireViewer();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: t.common.invalidInput };

  // 選手が大学と正式に契約していたら、契約した大学以外のリクルーターからは送信を拒否する
  // （同じ制限は DB の RLS でも強制している）
  const { data: conv } = await supabase
    .from("conversations")
    .select("player_id, recruiter_id")
    .eq("id", parsed.data.conversation_id)
    .maybeSingle();
  if (!conv) return { error: t.profile.cannotContact };
  if (profile.id === conv.recruiter_id) {
    const { data: allowed } = await supabase.rpc("recruiter_may_message", {
      p_player: conv.player_id,
      p_recruiter: conv.recruiter_id,
    });
    if (allowed !== true) return { error: t.profile.committedOther };
  }

  const source = detectLang(parsed.data.body);
  const target = source === "ja" ? "en" : "ja";
  const translated = await translate(parsed.data.body, source, target);

  const { error } = await supabase.from("messages").insert({
    conversation_id: parsed.data.conversation_id,
    sender_id: profile.id,
    body: parsed.data.body,
    source_lang: source,
    translated_body: translated,
  });
  if (error) return { error: t.profile.cannotContact };
  revalidatePath(`/messages/${parsed.data.conversation_id}`);
  revalidatePath("/messages");
  return { ok: true };
}
