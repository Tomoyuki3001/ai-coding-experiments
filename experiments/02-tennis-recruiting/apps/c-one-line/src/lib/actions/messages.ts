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
