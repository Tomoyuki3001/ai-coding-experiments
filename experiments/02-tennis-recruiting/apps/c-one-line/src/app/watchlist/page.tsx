import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { updateWatchNote } from "@/lib/actions/social";
import { PlayerCard } from "@/components/cards";

export default async function WatchlistPage() {
  const { supabase, profile } = await requireViewer();
  if (profile.role !== "recruiter") redirect("/feed");
  const { t } = await getDict();
  const { data: items } = await supabase
    .from("watchlist")
    .select("note, player:player_profiles(*, profile:profiles!inner(display_name, display_name_en), commitment:player_commitments(university))")
    .eq("recruiter_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{t.watchlist.title}</h1>
      {(items ?? []).length === 0 && <p className="text-stone-500">{t.common.none}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {(items ?? []).map((item) =>
          item.player ? (
            <div key={item.player.id} className="space-y-2">
              <PlayerCard player={item.player} profile={item.player.profile} commitment={item.player.commitment} t={t} />
              <form action={updateWatchNote} className="flex gap-2">
                <input type="hidden" name="player_id" value={item.player.id} />
                <input name="note" defaultValue={item.note ?? ""} maxLength={500} placeholder={t.watchlist.note} className="input" aria-label={t.watchlist.note} />
                <button className="btn-ghost">{t.common.save}</button>
              </form>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}
