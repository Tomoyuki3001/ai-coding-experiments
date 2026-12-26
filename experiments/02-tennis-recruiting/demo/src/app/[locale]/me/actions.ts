"use server";

import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { optNum, optStr, str } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  name_ja: z.string().min(1).max(40),
  name_en: z.string().min(1).max(60),
  school_name: z.string().max(80).nullable(),
  region: z.string().max(20).nullable(),
  handedness: z.enum(["right", "left"]).nullable(),
  play_style: z.enum(["aggressive_baseliner", "counter_puncher", "all_court", "serve_and_volley"]).nullable(),
  utr: z.number().min(1).max(16.5).nullable(),
  jta_rank: z.number().int().positive().nullable(),
  gpa: z.number().min(0).max(4).nullable(),
  toefl_ibt: z.number().int().min(0).max(120).nullable(),
  ielts: z.number().min(0).max(9).nullable(),
  eiken: z.string().max(20).nullable(),
  bio_ja: z.string().max(2000).nullable(),
  bio_en: z.string().max(2000).nullable(),
  video_urls: z.array(z.url({ protocol: /^https$/ })).max(5),
  show_school: z.boolean(),
  show_region: z.boolean(),
  show_academics: z.boolean(),
  show_birth_year: z.boolean(),
});

// プロフィールの更新。卒業予定年・生年月日・審査状態は列の権限で更新できない（DB 側で拒否）
export async function updatePlayerProfile(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const parsed = profileSchema.safeParse({
    name_ja: str(form, "name_ja"),
    name_en: str(form, "name_en"),
    school_name: optStr(form, "school_name"),
    region: optStr(form, "region"),
    handedness: optStr(form, "handedness"),
    play_style: optStr(form, "play_style"),
    utr: optNum(form, "utr"),
    jta_rank: optNum(form, "jta_rank"),
    gpa: optNum(form, "gpa"),
    toefl_ibt: optNum(form, "toefl_ibt"),
    ielts: optNum(form, "ielts"),
    eiken: optStr(form, "eiken"),
    bio_ja: optStr(form, "bio_ja"),
    bio_en: optStr(form, "bio_en"),
    video_urls: str(form, "video_urls")
      .split(/\r?\n/)
      .map((v) => v.trim())
      .filter(Boolean),
    show_school: form.get("show_school") === "on",
    show_region: form.get("show_region") === "on",
    show_academics: form.get("show_academics") === "on",
    show_birth_year: form.get("show_birth_year") === "on",
  });
  if (!parsed.success) return redirect({ href: "/me/profile?error=invalid_input", locale });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });

  const { error } = await supabase
    .from("players")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("profile_id", user.id);
  if (error) return redirect({ href: "/me/profile?error=not_allowed", locale });
  await supabase.from("profiles").update({ display_name: parsed.data.name_ja }).eq("id", user.id);
  redirect({ href: "/me/profile?done=1", locale });
}

const resultSchema = z.object({
  tournament_name: z.string().min(1).max(100),
  held_on: z.iso.date(),
  category: z.string().max(40).nullable(),
  result: z.string().min(1).max(40),
});

export async function addResult(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const parsed = resultSchema.safeParse({
    tournament_name: str(form, "tournament_name"),
    held_on: str(form, "held_on"),
    category: optStr(form, "category"),
    result: str(form, "result"),
  });
  if (!parsed.success) return redirect({ href: "/me/profile?error=invalid_input#results", locale });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });
  const { error } = await supabase.from("player_results").insert({ ...parsed.data, player_id: user.id });
  if (error) return redirect({ href: "/me/profile?error=not_allowed#results", locale });
  redirect({ href: "/me/profile?done=1#results", locale });
}

export async function deleteResult(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  await supabase.from("player_results").delete().eq("id", str(form, "id"));
  redirect({ href: "/me/profile#results", locale });
}
