"use server";

import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { str } from "@/lib/form";

export async function signOut(form: FormData) {
  const supabase = await createClient();
  // 共有アカウントなので、ほかの人のログインは切らない
  await supabase.auth.signOut({ scope: "local" });
  redirect({ href: "/", locale: str(form, "locale") || "ja" });
}
