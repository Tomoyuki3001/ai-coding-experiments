"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/session";
import { strOrNull } from "@/lib/labels";

// 日本時間の「YYYY-MM-DDTHH:mm」を timestamptz の文字列にする
function jst(v: FormDataEntryValue | null) {
  const s = strOrNull(v);
  return s ? `${s}:00+09:00` : null;
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireViewer(["recruiter", "parent", "admin"]);
  const title = strOrNull(formData.get("title"));
  const organizer = strOrNull(formData.get("organizer"));
  const venue = strOrNull(formData.get("venue"));
  const startsAt = jst(formData.get("starts_at"));
  if (!title || !organizer || !venue || !startsAt) redirect("/events/new?error=event_invalid");

  const { data, error } = await supabase
    .from("events")
    .insert({
      title,
      organizer,
      venue,
      city: strOrNull(formData.get("city")),
      starts_at: startsAt,
      ends_at: jst(formData.get("ends_at")),
      description: strOrNull(formData.get("description")),
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error || !data) redirect("/events/new?error=event_invalid");
  revalidatePath("/events");
  redirect(`/events/${data.id}`);
}

export async function toggleParticipation(formData: FormData) {
  const { supabase, user } = await requireViewer(["player"]);
  const eventId = String(formData.get("event_id"));
  if (formData.get("joined") === "1") {
    await supabase.from("event_participants").delete().eq("event_id", eventId).eq("player_id", user.id);
  } else {
    const { error } = await supabase.from("event_participants").insert({ event_id: eventId, player_id: user.id });
    if (error) redirect(`/events/${eventId}?error=needs_profile`);
  }
  revalidatePath(`/events/${eventId}`);
}
