"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";
import { strOrNull } from "@/lib/labels";

function backTo(formData: FormData, fallback: string) {
  const s = String(formData.get("back") ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

function withParam(path: string, key: string, value: string) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${value}`;
}

export async function createPost(formData: FormData) {
  const { supabase, user } = await requireViewer(["player", "recruiter"]);
  const body = String(formData.get("body") ?? "").trim();
  const video = strOrNull(formData.get("video_url"));
  if (!body) redirect("/home?error=post_empty");
  const { error } = await supabase.from("posts").insert({
    author_id: user.id,
    body,
    video_url: video && /^https?:\/\//i.test(video) ? video : null,
  });
  if (error) redirect("/home?error=post_failed");
  revalidatePath("/home");
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireViewer();
  await supabase.from("posts").delete().eq("id", String(formData.get("post_id")));
  revalidatePath(backTo(formData, "/home"));
}

export async function toggleFollow(formData: FormData) {
  const { supabase, user } = await requireViewer();
  const target = String(formData.get("target_id"));
  const following = formData.get("following") === "1";
  if (following) {
    await supabase.from("follows").delete().eq("follower_id", user.id).eq("followee_id", target);
  } else {
    await supabase.from("follows").insert({ follower_id: user.id, followee_id: target });
  }
  revalidatePath(backTo(formData, "/home"));
}

export async function toggleUniversityFollow(formData: FormData) {
  const { supabase, user } = await requireViewer(["player"]);
  const univ = String(formData.get("university_id"));
  const following = formData.get("following") === "1";
  if (following) {
    await supabase.from("university_follows").delete().eq("player_id", user.id).eq("university_id", univ);
  } else {
    const { error } = await supabase.from("university_follows").insert({ player_id: user.id, university_id: univ });
    if (error) redirect(withParam(backTo(formData, "/universities"), "error", "needs_profile"));
  }
  revalidatePath(backTo(formData, "/universities"));
}

export async function toggleWatchlist(formData: FormData) {
  const { supabase, user } = await requireViewer(["recruiter"]);
  const player = String(formData.get("player_id"));
  const saved = formData.get("saved") === "1";
  const eventId = strOrNull(formData.get("event_id"));
  if (saved) {
    await supabase.from("watchlist").delete().eq("recruiter_id", user.id).eq("player_id", player);
  } else {
    await supabase.from("watchlist").insert({ recruiter_id: user.id, player_id: player, event_id: eventId });
  }
  revalidatePath(backTo(formData, "/watchlist"));
}

export async function updateWatchNote(formData: FormData) {
  const { supabase, user } = await requireViewer(["recruiter"]);
  await supabase
    .from("watchlist")
    .update({ note: strOrNull(formData.get("note")) })
    .eq("recruiter_id", user.id)
    .eq("player_id", String(formData.get("player_id")));
  revalidatePath("/watchlist");
}

export async function reportUser(formData: FormData) {
  const { supabase, user } = await requireViewer();
  const back = backTo(formData, "/home");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!reason) redirect(withParam(back, "error", "report_empty"));
  await supabase.from("reports").insert({ reporter_id: user.id, target_id: String(formData.get("target_id")), reason });
  redirect(withParam(back, "ok", "reported"));
}

export async function blockUser(formData: FormData) {
  const { supabase, user } = await requireViewer();
  await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: String(formData.get("target_id")) });
  revalidatePath("/", "layout");
  redirect("/settings?ok=blocked");
}

export async function unblockUser(formData: FormData) {
  const { supabase, user } = await requireViewer();
  await supabase.from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", String(formData.get("target_id")));
  revalidatePath("/settings");
}
