"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";

type Status = "approved" | "rejected";

function status(formData: FormData): Status {
  return formData.get("status") === "approved" ? "approved" : "rejected";
}

export async function setPlayerStatus(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  const { error } = await supabase.rpc("admin_set_player_status", { pid: String(formData.get("id")), new_status: status(formData) });
  if (error) redirect(`/admin?error=${error.message.includes("guardian_not_approved") ? "guardian_not_approved" : "unknown"}`);
  revalidatePath("/admin");
}

export async function setGuardianStatus(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  await supabase.rpc("admin_set_guardian_status", { link_id: String(formData.get("id")), new_status: status(formData) });
  revalidatePath("/admin");
}

export async function setRecruiterStatus(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  await supabase.rpc("admin_set_recruiter_status", { rid: String(formData.get("id")), new_status: status(formData) });
  revalidatePath("/admin");
}

export async function closeReport(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  await supabase.from("reports").update({ status: "closed" }).eq("id", String(formData.get("id")));
  revalidatePath("/admin");
}

// 契約の登録（奨学金契約への署名などを管理者が確認して登録する）
export async function setCommitment(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  const { error } = await supabase.rpc("admin_set_commitment", {
    pid: String(formData.get("player_id")),
    univ: String(formData.get("university_id")),
    signed: String(formData.get("signed_on")),
  });
  if (error) redirect("/admin?error=unknown");
  revalidatePath("/admin");
}

export async function clearCommitment(formData: FormData) {
  const { supabase } = await requireViewer(["admin"]);
  await supabase.rpc("admin_clear_commitment", { pid: String(formData.get("player_id")) });
  revalidatePath("/admin");
}
