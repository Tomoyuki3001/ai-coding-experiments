"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCALE_COOKIE, toLocale } from "@/i18n/request";
import { createClient } from "@/lib/supabase/server";

// 外部サイトへのリダイレクトを防ぐため、アプリ内のパスだけを許す
function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

export async function login(formData: FormData) {
  const supabase = await createClient();
  const next = safeNext(formData.get("next"), "/home");
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error || !data.user) {
    redirect(`/login?error=invalid_login&next=${encodeURIComponent(next)}`);
  }
  // プロフィールに保存した言語を表示に反映する
  const { data: profile } = await supabase.from("profiles").select("locale").eq("id", data.user.id).single();
  if (profile) {
    (await cookies()).set(LOCALE_COOKIE, toLocale(profile.locale), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  redirect(next);
}

export async function signup(formData: FormData) {
  const role = String(formData.get("role"));
  const next = safeNext(formData.get("next"), "/onboarding");
  const back = role === "parent" ? next : "/signup";
  if (!["player", "recruiter", "parent"].includes(role)) redirect(`${back}${back.includes("?") ? "&" : "?"}error=invalid_role`);

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  if (!email || password.length < 8 || !displayName) {
    redirect(`${back}${back.includes("?") ? "&" : "?"}error=signup_invalid`);
  }

  const locale = toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role, display_name: displayName, locale } },
  });
  if (error) {
    redirect(`${back}${back.includes("?") ? "&" : "?"}error=signup_failed`);
  }
  redirect(next);
}
