import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, FlashMessage, Notice, PageTitle, Pill } from "@/components/ui";
import { PlayerCard } from "@/components/PlayerCard";
import { SubmitButton } from "@/components/SubmitButton";
import { formatDate, formatDateTime } from "@/lib/labels";
import { toggleParticipation } from "../actions";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("events");
  const locale = await getLocale();
  const back = `/events/${id}`;

  const { data: event } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!event) notFound();

  const { data: parts } = await supabase.from("event_participants").select("player_id").eq("event_id", id);
  const ids = (parts ?? []).map((p) => p.player_id);
  const [{ data: players }, { data: watch }] = await Promise.all([
    ids.length ? supabase.from("player_directory").select("*").in("id", ids).order("utr", { ascending: false, nullsFirst: false }) : Promise.resolve({ data: [] }),
    profile.role === "recruiter"
      ? supabase.from("watchlist").select("player_id").eq("recruiter_id", user.id)
      : Promise.resolve({ data: [] as { player_id: string }[] }),
  ]);
  const saved = new Set((watch ?? []).map((w) => w.player_id));
  const joined = ids.includes(user.id);
  const isPast = new Date(event.ends_at ?? event.starts_at) < new Date();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />
        <PageTitle sub={event.organizer}>{event.title}</PageTitle>
        <div className="card space-y-2 text-sm">
          <p>
            <span className="font-semibold">{t("when")}：</span>
            {formatDateTime(event.starts_at, locale)}
            {event.ends_at && ` – ${formatDateTime(event.ends_at, locale)}`}
          </p>
          <p>
            <span className="font-semibold">{t("where")}：</span>
            {[event.venue, event.city].filter(Boolean).join(" · ")}
          </p>
          {event.description && <p className="whitespace-pre-wrap pt-2">{event.description}</p>}
          {isPast && <Pill>{t("finished")}</Pill>}
        </div>

        <section className="space-y-3">
          <h2 className="font-bold">{t("participantList", { count: players?.length ?? 0 })}</h2>
          {profile.role === "recruiter" && <Notice>{t("recruiterHint")}</Notice>}
          {players && players.length > 0 ? (
            players.map((p) => (
              <PlayerCard
                key={p.id}
                p={p}
                back={back}
                eventId={id}
                watch={profile.role === "recruiter" ? { saved: saved.has(p.id ?? "") } : undefined}
              />
            ))
          ) : (
            <Empty>{t("noParticipants")}</Empty>
          )}
        </section>
      </div>

      <aside className="space-y-4">
        {profile.role === "player" && !isPast && (
          <form action={toggleParticipation} className="card space-y-2">
            <input type="hidden" name="event_id" value={id} />
            <input type="hidden" name="joined" value={joined ? "1" : "0"} />
            <SubmitButton className={joined ? "btn-secondary w-full" : "btn-primary w-full"}>
              {joined ? t("leave") : t("join")}
            </SubmitButton>
            <p className="text-xs text-neutral-500">{t("joinNote")}</p>
          </form>
        )}
        <div className="card text-xs text-neutral-500">
          {t("createdOn", { date: formatDate(event.created_at, locale) })}
        </div>
      </aside>
    </div>
  );
}
