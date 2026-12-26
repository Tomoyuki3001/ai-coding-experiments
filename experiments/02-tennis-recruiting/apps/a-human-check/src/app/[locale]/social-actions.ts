"use server";

import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { optStr, str } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { detectLang } from "@/lib/translate";

// 戻り先は同じサイト内のパスだけを許す
function backTo(form: FormData, fallback: string): string {
  const p = str(form, "return_to");
  return p.startsWith("/") && !p.startsWith("//") ? p : fallback;
}

function withParam(path: string, key: string, value: string): string {
  const [base, hash] = path.split("#");
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${key}=${value}${hash ? `#${hash}` : ""}`;
}

async function ctx(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });
  return { locale, supabase, uid: user.id };
}

// ---------- 投稿 ----------
export async function createPost(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const body = str(form, "body");
  const video = optStr(form, "video_url");
  const ok = z
    .object({ body: z.string().min(1).max(2000), video: z.url({ protocol: /^https$/ }).nullable() })
    .safeParse({ body, video });
  if (!ok.success) return redirect({ href: "/home?error=invalid_input", locale });
  const { error } = await supabase
    .from("posts")
    .insert({ author_id: uid, body, lang: detectLang(body), video_url: video });
  if (error) return redirect({ href: "/home?error=not_allowed", locale });
  redirect({ href: "/home", locale });
}

export async function deletePost(form: FormData) {
  const { locale, supabase } = await ctx(form);
  await supabase.from("posts").delete().eq("id", str(form, "id"));
  redirect({ href: backTo(form, "/home"), locale });
}

// ---------- フォロー ----------
export async function toggleFollow(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const target = str(form, "target_id");
  if (str(form, "mode") === "unfollow") {
    await supabase.from("follows").delete().eq("follower_id", uid).eq("followee_id", target);
  } else {
    const { error } = await supabase.from("follows").insert({ follower_id: uid, followee_id: target });
    if (error && error.code !== "23505") return redirect({ href: withParam(backTo(form, "/home"), "error", "not_allowed"), locale });
  }
  redirect({ href: backTo(form, "/home"), locale });
}

export async function toggleUniversityFollow(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const uni = str(form, "university_id");
  if (str(form, "mode") === "unfollow") {
    await supabase.from("university_follows").delete().eq("player_id", uid).eq("university_id", uni);
  } else {
    const { error } = await supabase.from("university_follows").insert({ player_id: uid, university_id: uni });
    if (error && error.code !== "23505") return redirect({ href: withParam(backTo(form, "/universities"), "error", "not_allowed"), locale });
  }
  redirect({ href: backTo(form, `/universities/${uni}`), locale });
}

// ---------- 大学ページ（所属の認証済みリクルーターのみ。RLS で制御） ----------
export async function updateUniversity(form: FormData) {
  const { locale, supabase } = await ctx(form);
  const id = str(form, "id");
  const parsed = z
    .object({
      description_en: z.string().max(3000).nullable(),
      description_ja: z.string().max(3000).nullable(),
      roster_needs: z.string().max(1000).nullable(),
      website: z.url({ protocol: /^https?$/ }).nullable(),
    })
    .safeParse({
      description_en: optStr(form, "description_en"),
      description_ja: optStr(form, "description_ja"),
      roster_needs: optStr(form, "roster_needs"),
      website: optStr(form, "website"),
    });
  if (!parsed.success) return redirect({ href: `/universities/${id}/edit?error=invalid_input`, locale });
  const { data, error } = await supabase.from("universities").update(parsed.data).eq("id", id).select("id");
  if (error || !data?.length) return redirect({ href: `/universities/${id}/edit?error=not_allowed`, locale });
  redirect({ href: `/universities/${id}?done=1`, locale });
}

// ---------- イベント ----------
export async function toggleEventParticipation(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const eventId = str(form, "event_id");
  if (str(form, "mode") === "leave") {
    await supabase.from("event_participants").delete().eq("event_id", eventId).eq("player_id", uid);
  } else {
    const { error } = await supabase.from("event_participants").insert({ event_id: eventId, player_id: uid });
    if (error && error.code !== "23505") return redirect({ href: `/events/${eventId}?error=not_allowed`, locale });
  }
  redirect({ href: `/events/${eventId}`, locale });
}

export async function toggleEventSave(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const eventId = str(form, "event_id");
  const playerId = str(form, "player_id");
  if (str(form, "mode") === "remove") {
    await supabase.from("event_saved_players").delete().eq("event_id", eventId).eq("recruiter_id", uid).eq("player_id", playerId);
  } else {
    const { error } = await supabase.from("event_saved_players").insert({ event_id: eventId, recruiter_id: uid, player_id: playerId });
    if (error && error.code !== "23505") return redirect({ href: `/events/${eventId}?error=not_allowed`, locale });
  }
  redirect({ href: `/events/${eventId}#participants`, locale });
}

const eventSchema = z
  .object({
    title: z.string().min(1).max(120),
    organizer_name: z.string().min(1).max(120),
    starts_at: z.string().min(1),
    ends_at: z.string().min(1),
    venue: z.string().min(1).max(120),
    city: z.string().min(1).max(60),
    description_ja: z.string().max(3000).nullable(),
    description_en: z.string().max(3000).nullable(),
  })
  .refine((v) => !Number.isNaN(Date.parse(v.starts_at)) && !Number.isNaN(Date.parse(v.ends_at)) && Date.parse(v.ends_at) >= Date.parse(v.starts_at));

// どの主催者のイベントでも同じ形で登録できる（作成できるのは認証済みリクルーターと管理者。RLS で制御）
export async function createEvent(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const parsed = eventSchema.safeParse({
    title: str(form, "title"),
    organizer_name: str(form, "organizer_name"),
    starts_at: str(form, "starts_at"),
    ends_at: str(form, "ends_at"),
    venue: str(form, "venue"),
    city: str(form, "city"),
    description_ja: optStr(form, "description_ja"),
    description_en: optStr(form, "description_en"),
  });
  if (!parsed.success) return redirect({ href: "/events?error=invalid_input#new", locale });
  // datetime-local は日本時間として扱う
  const toJst = (v: string) => new Date(`${v}:00+09:00`).toISOString();
  const { data, error } = await supabase
    .from("events")
    .insert({ ...parsed.data, starts_at: toJst(parsed.data.starts_at), ends_at: toJst(parsed.data.ends_at), created_by: uid })
    .select("id")
    .single();
  if (error || !data) return redirect({ href: "/events?error=not_allowed#new", locale });
  redirect({ href: `/events/${data.id}`, locale });
}

// ---------- ウォッチリストのメモ ----------
export async function updateWatchNote(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  await supabase
    .from("watchlist_items")
    .update({ note: optStr(form, "note") })
    .eq("recruiter_id", uid)
    .eq("player_id", str(form, "player_id"));
  redirect({ href: "/watchlist?done=1", locale });
}

export async function removeFromWatchlist(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  await supabase.from("watchlist_items").delete().eq("recruiter_id", uid).eq("player_id", str(form, "player_id"));
  redirect({ href: "/watchlist", locale });
}

// ---------- 通報・ブロック ----------
export async function submitReport(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const parsed = z
    .object({ target_type: z.enum(["profile", "post", "message"]), target_id: z.guid(), reason: z.string().min(1).max(1000) })
    .safeParse({ target_type: str(form, "target_type"), target_id: str(form, "target_id"), reason: str(form, "reason") });
  const back = backTo(form, "/home");
  if (!parsed.success) return redirect({ href: withParam(back, "error", "invalid_input"), locale });
  const { error } = await supabase.from("reports").insert({ ...parsed.data, reporter_id: uid });
  if (error) return redirect({ href: withParam(back, "error", "not_allowed"), locale });
  redirect({ href: withParam(back, "reported", "1"), locale });
}

export async function toggleBlock(form: FormData) {
  const { locale, supabase, uid } = await ctx(form);
  const target = str(form, "target_id");
  if (str(form, "mode") === "unblock") {
    await supabase.from("blocks").delete().eq("blocker_id", uid).eq("blocked_id", target);
    return redirect({ href: backTo(form, "/settings"), locale });
  }
  const { error } = await supabase.from("blocks").insert({ blocker_id: uid, blocked_id: target });
  if (error && error.code !== "23505") return redirect({ href: withParam(backTo(form, "/settings"), "error", "not_allowed"), locale });
  // ブロックした相手のページはもう見えないので、設定画面に移る
  redirect({ href: "/settings?blocked=1", locale });
}

// ---------- 管理者：通報の対応 ----------
export async function handleReport(form: FormData) {
  const { locale, supabase } = await ctx(form);
  const status = str(form, "status") === "dismissed" ? "dismissed" : "resolved";
  const { data, error } = await supabase
    .from("reports")
    .update({ status, handled_at: new Date().toISOString() })
    .eq("id", str(form, "id"))
    .select("id");
  if (error || !data?.length) return redirect({ href: "/admin/reports?error=not_allowed", locale });
  redirect({ href: "/admin/reports?done=1", locale });
}

// ---------- 設定：表示言語 ----------
export async function updateLocalePreference(form: FormData) {
  const { supabase, uid } = await ctx(form);
  const next = str(form, "pref_locale") === "en" ? "en" : "ja";
  await supabase.from("profiles").update({ locale: next }).eq("id", uid);
  redirect({ href: "/settings?done=1", locale: next });
}
