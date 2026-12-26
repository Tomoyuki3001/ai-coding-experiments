"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import type { ActionState } from "./types";

// 空欄は null として保存する
const opt = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), schema.nullable());
const optText = (max: number) => opt(z.string().trim().max(max));
const optUrl = opt(z.url({ protocol: /^https?$/ }).max(500));
const optInt = (min: number, max: number) => opt(z.coerce.number().int().min(min).max(max));
const checkbox = z.preprocess((v) => v === "on", z.boolean());

const baseSchema = z.object({
  display_name: z.string().trim().min(1).max(80),
  display_name_en: optText(80),
  bio: optText(2000),
});

const playerSchema = z.object({
  gender: opt(z.enum(["male", "female"])),
  graduation_year: optInt(2020, 2040),
  prefecture: optText(20),
  school: optText(120),
  handedness: opt(z.enum(["right", "left"])),
  backhand: opt(z.enum(["one", "two"])),
  height_cm: optInt(120, 230),
  utr: opt(z.coerce.number().min(1).max(16.5)),
  jta_ranking: optText(120),
  itf_ranking: optInt(1, 100000),
  gpa: opt(z.coerce.number().min(0).max(5)),
  english_test: optText(120),
  intended_major: optText(120),
  video_url: optUrl,
  achievements: optText(3000),
  is_public: checkbox,
  allow_unverified_contact: checkbox,
});

const recruiterSchema = z.object({
  university: optText(160),
  division: opt(z.enum(["NCAA D1", "NCAA D2", "NCAA D3", "NAIA", "NJCAA"])),
  team: opt(z.enum(["men", "women", "both"])),
  title: optText(120),
  state: optText(40),
  website: optUrl,
});

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const { supabase, profile } = await requireViewer();
  const input = Object.fromEntries(formData);

  const base = baseSchema.safeParse(input);
  if (!base.success) return { error: t.common.invalidInput };
  const { error: e1 } = await supabase.from("profiles").update(base.data).eq("id", profile.id);
  if (e1) return { error: t.common.error };

  if (profile.role === "player") {
    const p = playerSchema.safeParse(input);
    if (!p.success) return { error: t.common.invalidInput };
    const { error } = await supabase.from("player_profiles").update(p.data).eq("id", profile.id);
    if (error) return { error: t.common.error };
  } else {
    const r = recruiterSchema.safeParse(input);
    if (!r.success) return { error: t.common.invalidInput };
    const { error } = await supabase.from("recruiter_profiles").update(r.data).eq("id", profile.id);
    if (error) return { error: t.common.error };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
