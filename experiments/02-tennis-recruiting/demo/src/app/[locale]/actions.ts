"use server";

import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { str } from "@/lib/form";

export async function signOut(form: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: "/", locale: str(form, "locale") || "ja" });
}
