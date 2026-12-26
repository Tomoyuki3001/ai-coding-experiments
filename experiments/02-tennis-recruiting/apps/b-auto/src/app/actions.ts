"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { LOCALE_COOKIE, toLocale } from "@/i18n/request";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/session";

// 表示言語の切り替え。Cookie に保存し、ログイン中ならプロフィールにも保存する
export async function setLocale(formData: FormData) {
  const locale = toLocale(String(formData.get("locale")));
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  const viewer = await getViewer();
  if (viewer) {
    await viewer.supabase.from("profiles").update({ locale }).eq("id", viewer.user.id);
  }
  revalidatePath("/", "layout");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
