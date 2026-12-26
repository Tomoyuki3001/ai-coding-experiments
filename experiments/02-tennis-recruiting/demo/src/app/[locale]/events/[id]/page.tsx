import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { CommitmentBadge } from "@/components/CommitmentBadge";
import { ContactBadge } from "@/components/ContactBadge";
import { Badge, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateForList } from "@/lib/contact";
import { paren } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function EventPage({ params }: PageProps<"/[locale]/events/[id]">) {
  const { locale, id } = await params;
  const { supabase, userId, profile, recruiter } = await requireSession(locale);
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
      <Card>
        <p className="text-sm font-medium text-brand">
          {format.dateTimeRange(new Date(e.starts_at), new Date(e.ends_at), { dateStyle: "long", timeStyle: "short" })}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{e.title}</h1>
        <p className="mt-2 text-sm text-gray-700">{t("organizer")}: {e.organizer_name}</p>
        <p className="text-sm text-gray-700">📍 {e.venue}{paren(locale, e.city)}</p>
        {description ? <p className="mt-4 whitespace-pre-wrap text-sm">{description}</p> : null}
        {joined ? <p className="mt-4"><Badge color="green">✓ {t("joined")}</Badge></p> : null}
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
                  {savedSet.has(p.id!) ? <Badge>★ {t("interested")}</Badge> : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
