"use server";

import { redirect } from "@/i18n/navigation";
import { str } from "@/lib/form";
import { APP_URL } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const ALLOWED = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);
const MAX_BYTES = 5 * 1024 * 1024;

function safeReturnPath(p: string): string {
  return p === "/guardian" ? "/guardian" : "/onboarding";
}

// 身分証のアップロード（選手・保護者）。ファイルは本人のフォルダにだけ置ける（Storage の RLS）
export async function uploadIdentityDocument(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const back = safeReturnPath(str(form, "return_to"));
  const file = form.get("document");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES || !ALLOWED.has(file.type)) {
    redirect({ href: `${back}?error=upload_failed`, locale });
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });

  const path = `${user.id}/${Date.now()}.${ALLOWED.get(file.type)}`;
  const { error: upErr } = await supabase.storage
    .from("identity-documents")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (upErr) return redirect({ href: `${back}?error=upload_failed`, locale });

  const { error } = await supabase.rpc("submit_identity_document", { path });
  if (error) return redirect({ href: `${back}?error=upload_failed`, locale });
  redirect({ href: `${back}?done=uploaded`, locale });
}

// 保護者の招待（18歳未満の選手）。招待メールはモック受信箱に届く
export async function inviteGuardian(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const { error } = await supabase.rpc("invite_guardian", {
    email: str(form, "guardian_email"),
    app_url: `${APP_URL}/${locale}`,
  });
  if (error) return redirect({ href: "/onboarding?error=invalid_input", locale });
  redirect({ href: "/onboarding?done=invited", locale });
}
