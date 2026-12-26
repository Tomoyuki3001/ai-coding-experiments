"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import type { ActionState } from "./types";

const uuid = z.guid();

export async function createPost(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const { supabase, profile } = await requireViewer();
  const parsed = z
    .object({
      body: z.string().trim().min(1).max(2000),
      video_url: z.preprocess((v) => (v === "" ? null : v), z.url({ protocol: /^https?$/ }).max(500).nullable()),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: t.common.invalidInput };
  const { error } = await supabase.from("posts").insert({ ...parsed.data, author_id: profile.id });
  if (error) return { error: t.common.error };
  revalidatePath("/feed");
  return { ok: true };
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireViewer();
  const id = uuid.parse(formData.get("id"));
  await supabase.from("posts").delete().eq("id", id); // RLS で本人の投稿のみ削除される
  revalidatePath("/feed");
}

export async function toggleWatch(formData: FormData) {
  const { supabase, profile } = await requireViewer();
  if (profile.role !== "recruiter") return;
  const playerId = uuid.parse(formData.get("player_id"));
  const { data } = await supabase
    .from("watchlist")
    .select("player_id")
    .eq("recruiter_id", profile.id)
    .eq("player_id", playerId)
    .maybeSingle();
  if (data) {
    await supabase.from("watchlist").delete().eq("recruiter_id", profile.id).eq("player_id", playerId);
  } else {
    await supabase.from("watchlist").insert({ recruiter_id: profile.id, player_id: playerId });
  }
  revalidatePath(`/u/${playerId}`);
  revalidatePath("/watchlist");
}

export async function updateWatchNote(formData: FormData) {
  const { supabase, profile } = await requireViewer();
  const playerId = uuid.parse(formData.get("player_id"));
  const note = z.string().trim().max(500).parse(formData.get("note") ?? "");
  await supabase
    .from("watchlist")
    .update({ note: note || null })
    .eq("recruiter_id", profile.id)
    .eq("player_id", playerId);
  revalidatePath("/watchlist");
}

export async function toggleBlock(formData: FormData) {
  const { supabase, profile } = await requireViewer();
  const targetId = uuid.parse(formData.get("target_id"));
  if (targetId === profile.id) return;
  const { data } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", profile.id)
    .eq("blocked_id", targetId)
    .maybeSingle();
  if (data) {
    await supabase.from("blocks").delete().eq("blocker_id", profile.id).eq("blocked_id", targetId);
  } else {
    await supabase.from("blocks").insert({ blocker_id: profile.id, blocked_id: targetId });
  }
  revalidatePath(`/u/${targetId}`);
}

export async function reportUser(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const { supabase, profile } = await requireViewer();
  const parsed = z
    .object({ target_id: uuid, reason: z.string().trim().min(1).max(1000) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success || parsed.data.target_id === profile.id) return { error: t.common.invalidInput };
  const { error } = await supabase.from("reports").insert({ ...parsed.data, reporter_id: profile.id });
  if (error) return { error: t.common.error };
  return { ok: true };
}

/** 会話を開始（すでにあればその会話へ移動） */
export async function startConversation(formData: FormData) {
  const { supabase, profile } = await requireViewer();
  const targetId = uuid.parse(formData.get("target_id"));
  const pair =
    profile.role === "player"
      ? { player_id: profile.id, recruiter_id: targetId }
      : { player_id: targetId, recruiter_id: profile.id };

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("player_id", pair.player_id)
    .eq("recruiter_id", pair.recruiter_id)
    .maybeSingle();
  if (existing) redirect(`/messages/${existing.id}`);

  // 契約済みの選手には、契約した大学以外のリクルーターから会話を始められない（RLS でも検査される）
  if (profile.role === "recruiter") {
    const { data: allowed } = await supabase.rpc("recruiter_may_message", {
      p_player: pair.player_id,
      p_recruiter: pair.recruiter_id,
    });
    if (allowed !== true) redirect(`/u/${targetId}?error=committed`);
  }

  // 連絡可否（ブロック・未確認リクルーターの制限）は RLS 側でも検査される
  const { data, error } = await supabase
    .from("conversations")
    .insert({ ...pair, created_by: profile.id })
    .select("id")
    .single();
  if (error || !data) redirect(`/u/${targetId}?error=contact`);
  redirect(`/messages/${data.id}`);
}
