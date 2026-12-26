"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";
import { GENDERS, HANDEDNESS, PLAY_STYLES, SCHOOL_LEVELS, numOrNull, oneOf, strOrNull } from "@/lib/labels";

function playerValues(formData: FormData) {
  const gradYear = numOrNull(formData.get("grad_year"));
  const birthDate = strOrNull(formData.get("birth_date"));
  const videoUrl = strOrNull(formData.get("video_url"));
  return {
    name_ja: strOrNull(formData.get("name_ja")),
    name_en: strOrNull(formData.get("name_en")),
    gender: oneOf(GENDERS, formData.get("gender")),
    birth_date: birthDate ?? "",
    grad_year: gradYear ?? 0,
    school_level: oneOf(SCHOOL_LEVELS, formData.get("school_level")) ?? "high_school",
    school_name: strOrNull(formData.get("school_name")),
    region: strOrNull(formData.get("region")),
    show_school: formData.get("show_school") === "on",
    show_region: formData.get("show_region") === "on",
    handedness: oneOf(HANDEDNESS, formData.get("handedness")),
    play_style: oneOf(PLAY_STYLES, formData.get("play_style")),
    utr: numOrNull(formData.get("utr")),
    jta_rank: numOrNull(formData.get("jta_rank")),
    gpa: numOrNull(formData.get("gpa")),
    toefl: numOrNull(formData.get("toefl")),
    eiken: strOrNull(formData.get("eiken")),
    results: strOrNull(formData.get("results")),
    // http(s) 以外の URL（javascript: など）は保存しない
    video_url: videoUrl && /^https?:\/\//i.test(videoUrl) ? videoUrl : null,
    bio: strOrNull(formData.get("bio")),
  };
}

// 選手プロフィールの保存（初回は作成、2回目以降は更新）
export async function savePlayerProfile(formData: FormData) {
  const { supabase, user } = await requireViewer(["player"]);
  const back = String(formData.get("back") ?? "/onboarding");
  const values = playerValues(formData);
  if (!values.birth_date || !values.grad_year) redirect(`${back}?error=profile_invalid`);

  const { data: existing } = await supabase.from("players").select("id").eq("id", user.id).maybeSingle();
  const { error } = existing
    ? await supabase.from("players").update(values).eq("id", user.id)
    : await supabase.from("players").insert({ id: user.id, ...values });
  if (error) redirect(`${back}?error=profile_invalid`);

  // 表示名も日本語名に合わせる
  if (values.name_ja) await supabase.from("profiles").update({ display_name: values.name_ja }).eq("id", user.id);

  revalidatePath("/", "layout");
  redirect(`${back}?ok=saved`);
}

export async function submitPlayerDocument(path: string) {
  const { supabase } = await requireViewer(["player"]);
  await supabase.rpc("submit_player_verification", { doc_path: path });
  revalidatePath("/onboarding");
}

export async function inviteGuardian(formData: FormData) {
  const { supabase } = await requireViewer(["player"]);
  const email = String(formData.get("email") ?? "").trim();
  const { error } = await supabase.rpc("invite_guardian", { email });
  if (error) redirect("/onboarding?error=invite_failed");
  revalidatePath("/onboarding");
  redirect("/onboarding?ok=invited");
}

export async function submitRecruiterVerification(formData: FormData) {
  const { supabase } = await requireViewer(["recruiter"]);
  const { error } = await supabase.rpc("submit_recruiter_verification", {
    univ: String(formData.get("university_id") ?? ""),
    email: String(formData.get("official_email") ?? "").trim(),
    job_title: String(formData.get("title") ?? "").trim(),
  });
  if (error) {
    redirect(`/onboarding?error=${error.message.includes("email_domain_mismatch") ? "email_domain_mismatch" : "verification_failed"}`);
  }
  revalidatePath("/", "layout");
  redirect("/onboarding?ok=submitted");
}
