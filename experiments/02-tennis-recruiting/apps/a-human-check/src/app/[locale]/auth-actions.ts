"use server";

import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { str } from "@/lib/form";
import { ageOn, computeGradYear } from "@/lib/school";
import { homePathFor } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

function back(locale: string, path: string, error: string, extra: Record<string, string> = {}): never {
  const qs = new URLSearchParams({ error, ...extra }).toString();
  return redirect({ href: `${path}?${qs}`, locale });
}

function mapAuthError(message: string): string {
  if (/already registered|already been registered|exists/i.test(message)) return "email_taken";
  if (/email domain/i.test(message)) return "domain_mismatch";
  if (/invitation/i.test(message)) return "invitation_invalid";
  if (/password/i.test(message)) return "weak_password";
  return "unknown";
}

// ---------- ログイン ----------
export async function signIn(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: str(form, "email"),
    password: str(form, "password"),
  });
  if (error || !data.user) back(locale, "/login", "invalid_credentials");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  if (!profile) back(locale, "/login", "unknown");
  if (profile.role === "player") {
    const { data: p } = await supabase.from("players").select("verification_status").eq("profile_id", data.user.id).single();
    if (p && p.verification_status !== "approved") redirect({ href: "/onboarding", locale });
  }
  redirect({ href: homePathFor(profile.role), locale });
}

// ---------- 選手の登録 ----------
const playerSchema = z
  .object({
    email: z.email(),
    password: z.string().min(8),
    name_ja: z.string().min(1).max(40),
    name_en: z.string().min(1).max(60),
    birth_date: z.iso.date(),
    school_level: z.enum(["junior_high", "high_school", "university"]),
    grade: z.coerce.number().int().min(1).max(4),
    hs_grad_year: z.coerce.number().int().min(2000).max(2100).optional(),
  })
  .refine((v) => v.school_level === "university" || v.grade <= 3, { path: ["grade"] })
  .refine((v) => v.school_level !== "university" || v.hs_grad_year !== undefined, { path: ["hs_grad_year"] });

export async function signUpPlayer(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const parsed = playerSchema.safeParse({
    email: str(form, "email"),
    password: str(form, "password"),
    name_ja: str(form, "name_ja"),
    name_en: str(form, "name_en"),
    birth_date: str(form, "birth_date"),
    school_level: str(form, "school_level"),
    grade: str(form, "grade"),
    hs_grad_year: str(form, "hs_grad_year") || undefined,
  });
  if (!parsed.success) back(locale, "/signup/player", "invalid_input");
  const v = parsed.data;

  const age = ageOn(v.birth_date);
  if (age < 12 || age > 30) back(locale, "/signup/player", "invalid_birth_date");

  const gradYear = computeGradYear(v.school_level, v.grade, v.hs_grad_year ?? null);

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: {
        role: "player",
        name_ja: v.name_ja,
        name_en: v.name_en,
        birth_date: v.birth_date,
        school_level: v.school_level,
        grade: v.grade,
        grad_year: gradYear,
        locale,
      },
    },
  });
  if (error) back(locale, "/signup/player", mapAuthError(error.message));
  redirect({ href: "/onboarding", locale });
}

// ---------- リクルーターの登録 ----------
const recruiterSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  display_name: z.string().min(1).max(80),
  title: z.string().max(80),
  university_id: z.guid(),
});

export async function signUpRecruiter(form: FormData) {
  const locale = str(form, "locale") || "en";
  const parsed = recruiterSchema.safeParse({
    email: str(form, "email"),
    password: str(form, "password"),
    display_name: str(form, "display_name"),
    title: str(form, "title"),
    university_id: str(form, "university_id"),
  });
  if (!parsed.success) back(locale, "/signup/recruiter", "invalid_input");
  const v = parsed.data;

  const supabase = await createClient();
  // 画面でもドメインを先に確認する（最終的な検査は DB のトリガー）
  const { data: uni } = await supabase.from("universities").select("email_domains").eq("id", v.university_id).single();
  const domain = v.email.split("@")[1]?.toLowerCase() ?? "";
  if (!uni || !uni.email_domains.includes(domain)) back(locale, "/signup/recruiter", "domain_mismatch");

  const { error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: { role: "recruiter", display_name: v.display_name, title: v.title, university_id: v.university_id, locale },
    },
  });
  if (error) back(locale, "/signup/recruiter", mapAuthError(error.message));
  redirect({ href: "/onboarding", locale });
}

// ---------- 保護者の登録（招待リンクから） ----------
const guardianSchema = z.object({
  token: z.string().min(8),
  email: z.email(),
  password: z.string().min(8),
  display_name: z.string().min(1).max(80),
});

export async function signUpGuardian(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const token = str(form, "token");
  const path = `/guardian/invite/${encodeURIComponent(token)}`;
  const parsed = guardianSchema.safeParse({
    token,
    email: str(form, "email"),
    password: str(form, "password"),
    display_name: str(form, "display_name"),
  });
  if (!parsed.success) back(locale, path, "invalid_input");
  const v = parsed.data;

  const supabase = await createClient();
  // 画面でも招待を先に確認する（最終的な検査は DB のトリガー）
  const { data: inv } = await supabase.rpc("get_guardian_invitation", { invite_token: v.token });
  const invitation = inv?.[0];
  if (!invitation || invitation.status !== "sent") back(locale, path, "invitation_invalid");
  if (invitation.guardian_email.toLowerCase() !== v.email.toLowerCase()) back(locale, path, "invitation_email_mismatch");

  const { error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: { data: { role: "guardian", display_name: v.display_name, invite_token: v.token, locale } },
  });
  if (error) back(locale, path, mapAuthError(error.message));
  redirect({ href: "/guardian", locale });
}
