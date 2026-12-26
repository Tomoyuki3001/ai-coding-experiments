import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { toggleEventParticipation, toggleEventSave } from "@/app/[locale]/social-actions";
import { CommitmentBadge } from "@/components/CommitmentBadge";
import { ContactBadge } from "@/components/ContactBadge";
import { FormError } from "@/components/FormError";
import { Alert, btn, btnSecondary, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateForList } from "@/lib/contact";
import { paren } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function EventPage({ params, searchParams }: PageProps<"/[locale]/events/[id]">) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const { supabase, userId, profile, player, recruiter } = await requireSession(locale);
  const t = await getTranslations("events");
  const tp = await getTranslations("player");
  const format = await getFormatter();

  const { data: e } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();

  const { data: parts } = await supabase.from("event_participants").select("player_id").eq("event_id", id);
  const ids = (parts ?? []).map((p) => p.player_id);
  const [{ data: players }, { data: saved }] = await Promise.all([
    supabase.from("player_directory").select("id, name_ja, name_en, utr, grad_year, handedness, play_style, contact_open_date, committed_university_id, committed_university_name, committed_university_name_ja").in("id", ids).order("utr", { ascending: false }),
    profile.role === "recruiter"
      ? supabase.from("event_saved_players").select("player_id").eq("event_id", id).eq("recruiter_id", userId)
      : Promise.resolve({ data: [] }),
  ]);
  const savedSet = new Set((saved ?? []).map((s) => s.player_id));
  const joined = ids.includes(userId);
  const verified = recruiter?.verification_status === "approved";
  const viewer = { verified, universityId: recruiter?.university_id ?? null };
  const description = locale === "ja" ? e.description_ja ?? e.description_en : e.description_en ?? e.description_ja;

  return (
    <div className="space-y-5">
      <Link href="/events" className="text-sm text-brand underline">← {t("back")}</Link>
      <FormError code={error} />
      <Card>
        <p className="text-sm font-medium text-brand">
          {format.dateTimeRange(new Date(e.starts_at), new Date(e.ends_at), { dateStyle: "long", timeStyle: "short" })}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{e.title}</h1>
        <p className="mt-2 text-sm text-gray-700">{t("organizer")}: {e.organizer_name}</p>
        <p className="text-sm text-gray-700">📍 {e.venue}{paren(locale, e.city)}</p>
        {description ? <p className="mt-4 whitespace-pre-wrap text-sm">{description}</p> : null}
        {profile.role === "player" ? (
          player?.verification_status === "approved" ? (
            <form action={toggleEventParticipation} className="mt-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="event_id" value={id} />
              <input type="hidden" name="mode" value={joined ? "leave" : "join"} />
              <button className={joined ? btnSecondary : btn}>{joined ? t("leave") : t("join")}</button>
              <p className="mt-2 text-xs text-gray-500">{t("joinNote")}</p>
            </form>
          ) : (
            <div className="mt-4"><Alert tone="warning">{t("joinNeedsApproval")}</Alert></div>
          )
        ) : null}
      </Card>

      <Card>
        <h2 id="participants" className="mb-1 font-semibold">{t("participantList", { n: players?.length ?? 0 })}</h2>
        {profile.role === "recruiter" ? <p className="mb-3 text-sm text-gray-600">{t("recruiterNote")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(players ?? []).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="text-sm">
                <Link href={`/players/${p.id}`} className="font-medium text-brand hover:underline">
                  {locale === "ja" ? p.name_ja : p.name_en}
                </Link>
                <p className="text-gray-600">
                  UTR {p.utr ?? "-"} ・ {p.grad_year} ・ {p.handedness ? tp(`hand.${p.handedness}`) : "-"} ・ {p.play_style ? tp(`style.${p.play_style}`) : "-"}
                </p>
              </div>
              {profile.role === "recruiter" ? (
                <div className="flex items-center gap-2">
                  <ContactBadge state={contactStateForList(viewer, p)} />
                  <CommitmentBadge locale={locale} player={p} />
                  <form action={toggleEventSave}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="event_id" value={id} />
                    <input type="hidden" name="player_id" value={p.id!} />
                    <input type="hidden" name="mode" value={savedSet.has(p.id!) ? "remove" : "save"} />
                    <button className={savedSet.has(p.id!) ? btn : btnSecondary}>
                      {savedSet.has(p.id!) ? `★ ${t("interested")}` : `☆ ${t("markInterested")}`}
                    </button>
                  </form>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
