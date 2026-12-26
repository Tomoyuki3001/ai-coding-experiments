"use server";

import { redirect } from "@/i18n/navigation";
import { DEMO_PASSWORD, demoAccounts } from "@/lib/demo-accounts";
import { str } from "@/lib/form";
import { homePathFor } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

// デモのアカウントを選んでログインする
export async function signInAsDemo(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const account = demoAccounts.find((a) => a.key === str(form, "account"));
  if (!account) return redirect({ href: "/login?error=sign_in_failed", locale });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: account.email, password: DEMO_PASSWORD });
  if (error || !data.user) return redirect({ href: "/login?error=sign_in_failed", locale });

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect({ href: profile ? homePathFor(profile.role) : "/", locale });
}
