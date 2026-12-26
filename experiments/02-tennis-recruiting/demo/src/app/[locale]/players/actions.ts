"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import { str } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";

export async function toggleWatchlist(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const playerId = str(form, "player_id");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });

  if (str(form, "mode") === "remove") {
    await supabase.from("watchlist_items").delete().eq("recruiter_id", user.id).eq("player_id", playerId);
  } else {
    const { error } = await supabase
      .from("watchlist_items")
      .insert({ recruiter_id: user.id, player_id: playerId });
    // 23505：ほかの人が先に入れていた（共有アカウントなので起こる）
    if (error && error.code !== "23505") return redirect({ href: `/players/${playerId}?error=not_allowed`, locale });
  }
  revalidatePath(`/${locale}/players/${playerId}`);
  redirect({ href: `/players/${playerId}`, locale });
}

export async function removeFromWatchlist(form: FormData) {
  const locale = str(form, "locale") || "ja";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });
  await supabase.from("watchlist_items").delete().eq("recruiter_id", user.id).eq("player_id", str(form, "player_id"));
  redirect({ href: "/watchlist", locale });
}
