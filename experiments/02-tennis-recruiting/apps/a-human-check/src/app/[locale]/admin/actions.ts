"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { str } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";

export async function reviewPlayer(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_review_player", {
    pid: str(form, "id"),
    approve: str(form, "decision") === "approve",
  });
  if (error) return redirect({ href: "/admin/verifications?error=not_allowed", locale });
  revalidatePath(`/${locale}/admin/verifications`);
  redirect({ href: "/admin/verifications?done=1", locale });
}

export async function reviewRecruiter(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_review_recruiter", {
    rid: str(form, "id"),
    approve: str(form, "decision") === "approve",
  });
  if (error) return redirect({ href: "/admin/verifications?error=not_allowed", locale });
  redirect({ href: "/admin/verifications?done=1", locale });
}

const ruleSchema = z.object({
  years_before_grad: z.coerce.number().int().min(0).max(6),
  month: z.coerce.number().int().min(1).max(12),
  day: z.coerce.number().int().min(1).max(28),
});

export async function updateContactRule(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const parsed = ruleSchema.safeParse({
    years_before_grad: str(form, "years_before_grad"),
    month: str(form, "month"),
    day: str(form, "day"),
  });
  if (!parsed.success) return redirect({ href: "/admin/settings?error=invalid_input", locale });
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("app_settings")
    .update({ value: parsed.data, updated_at: new Date().toISOString() })
    .eq("key", "contact_open_rule")
    .select();
  if (error || !data?.length) return redirect({ href: "/admin/settings?error=not_allowed", locale });
  redirect({ href: "/admin/settings?done=1", locale });
}
