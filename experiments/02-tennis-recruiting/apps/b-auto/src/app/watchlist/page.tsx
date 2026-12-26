import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { updateWatchNote } from "@/app/social-actions";
import { Empty, PageTitle } from "@/components/ui";
import { PlayerCard } from "@/components/PlayerCard";
import { SubmitButton } from "@/components/SubmitButton";

export default async function WatchlistPage() {
  const { supabase, user } = await requireViewer(["recruiter"]);
  const t = await getTranslations();

  const { data: items } = await supabase
    .from("watchlist")
    .select("player_id, note, created_at, events(id, title)")
    .eq("recruiter_id", user.id)
    .order("created_at", { ascending: false });

  const ids = (items ?? []).map((i) => i.player_id);
  const { data: players } = ids.length
    ? await supabase.from("player_directory").select("*").in("id", ids)
    : { data: [] };
  const byId = new Map((players ?? []).map((p) => [p.id, p]));

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <PageTitle sub={t("watchlist.sub")}>{t("watchlist.title")}</PageTitle>
      {items && items.length > 0 ? (
        items.map((i) => {
          const p = byId.get(i.player_id);
          if (!p) return null;
          return (
            <PlayerCard key={i.player_id} p={p} back="/watchlist" watch={{ saved: true }}>
              {i.events && (
                <p className="text-xs text-neutral-600">
                  {t("watchlist.fromEvent")}{" "}
                  <Link href={`/events/${i.events.id}`} className="text-court underline">{i.events.title}</Link>
                </p>
              )}
              <form action={updateWatchNote} className="flex gap-2">
                <input type="hidden" name="player_id" value={i.player_id} />
                <input name="note" defaultValue={i.note ?? ""} placeholder={t("watchlist.note")} className="input text-xs" />
                <SubmitButton className="btn-secondary !py-1 text-xs">{t("common.save")}</SubmitButton>
              </form>
            </PlayerCard>
          );
        })
      ) : (
        <Empty>{t("watchlist.empty")}</Empty>
      )}
    </div>
  );
}
