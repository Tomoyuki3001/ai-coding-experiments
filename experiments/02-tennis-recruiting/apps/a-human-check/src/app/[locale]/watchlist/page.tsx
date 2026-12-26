import { getTranslations } from "next-intl/server";
import { removeFromWatchlist, updateWatchNote } from "@/app/[locale]/social-actions";
import { CommitmentBadge } from "@/components/CommitmentBadge";
import { ContactBadge } from "@/components/ContactBadge";
import { Alert, btnDanger, btnSecondary, Card, input, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateForList } from "@/lib/contact";
import { requireSession } from "@/lib/session";

export default async function WatchlistPage({ params, searchParams }: PageProps<"/[locale]/watchlist">) {
  const { locale } = await params;
  const { done } = await searchParams;
  const { supabase, recruiter } = await requireSession(locale, ["recruiter"]);
  const t = await getTranslations("watchlist");
  const verified = recruiter?.verification_status === "approved";
  const viewer = { verified, universityId: recruiter?.university_id ?? null };

  const [{ data: items }, { data: eventSaves }] = await Promise.all([
    supabase.from("watchlist_items").select("player_id, note, created_at").order("created_at", { ascending: false }),
    supabase.from("event_saved_players").select("player_id, events(id, title)"),
  ]);
  const ids = [...new Set([...(items ?? []).map((i) => i.player_id), ...(eventSaves ?? []).map((e) => e.player_id)])];
  const { data: players } = await supabase
    .from("player_directory")
    .select("id, name_ja, name_en, utr, grad_year, contact_open_date, committed_university_id, committed_university_name, committed_university_name_ja")
    .in("id", ids);
  const byId = new Map((players ?? []).map((p) => [p.id, p]));
  const name = (id: string) => {
    const p = byId.get(id);
    return p ? (locale === "ja" ? p.name_ja : p.name_en) : null;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}
      <Card>
        {(items ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("empty")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(items ?? []).map((i) => {
            const p = byId.get(i.player_id);
            if (!p) return null; // 承認が外れた・ブロック関係になった選手は表示しない
            return (
              <li key={i.player_id} className="space-y-2 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link href={`/players/${i.player_id}`} className="font-medium text-brand hover:underline">{name(i.player_id)}</Link>
                    <span className="ml-2 text-xs text-gray-500">UTR {p.utr ?? "-"} ・ {p.grad_year}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ContactBadge state={contactStateForList(viewer, p)} />
                    <CommitmentBadge locale={locale} player={p} />
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <form action={updateWatchNote} className="flex flex-1 gap-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="player_id" value={i.player_id} />
                    <input className={input} name="note" defaultValue={i.note ?? ""} placeholder={t("note")} />
                    <button className={btnSecondary}>{t("saveNote")}</button>
                  </form>
                  <form action={removeFromWatchlist}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="player_id" value={i.player_id} />
                    <button className={btnDanger}>{t("remove")}</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-2 font-semibold">{t("fromEvents")}</h2>
        {(eventSaves ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("emptyEvents")}</p> : null}
        <ul className="space-y-1 text-sm">
          {(eventSaves ?? []).map((s) =>
            name(s.player_id) && s.events ? (
              <li key={`${s.events.id}-${s.player_id}`}>
                <Link href={`/players/${s.player_id}`} className="text-brand hover:underline">{name(s.player_id)}</Link>
                <span className="text-gray-500"> — </span>
                <Link href={`/events/${s.events.id}`} className="text-gray-600 hover:underline">{s.events.title}</Link>
              </li>
            ) : null,
          )}
        </ul>
      </Card>
    </div>
  );
}
