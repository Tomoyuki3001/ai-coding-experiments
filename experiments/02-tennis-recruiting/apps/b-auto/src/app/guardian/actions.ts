"use server";

import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";

// 保護者が招待を受け、身分証を提出する（→ 審査中）
export async function acceptGuardianInvite(token: string, path: string) {
  const { supabase } = await requireViewer(["parent"]);
  await supabase.rpc("accept_guardian_invite", { token, doc_path: path });
  revalidatePath("/guardian");
  revalidatePath("/guardian/accept");
}
