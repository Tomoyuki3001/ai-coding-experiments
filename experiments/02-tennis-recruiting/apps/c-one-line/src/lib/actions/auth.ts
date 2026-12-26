"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getDict, LOCALE_COOKIE } from "@/lib/i18n";
import type { ActionState } from "./types";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: t.common.invalidInput };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: t.auth.invalid };
  redirect("/feed");
}

const signupSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
  display_name: z.string().trim().min(1).max(80),
  role: z.enum(["player", "recruiter"]),
});

export async function signup(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getDict();
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: t.common.invalidInput };
  const { email, password, display_name, role } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name, role } },
  });
  if (error) return { error: `${t.auth.signupFailed}: ${error.message}` };
  redirect("/profile/edit");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function setLocale(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "ja";
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  const back = String(formData.get("back") ?? "/");
  redirect(back.startsWith("/") && !back.startsWith("//") ? back : "/");
}
