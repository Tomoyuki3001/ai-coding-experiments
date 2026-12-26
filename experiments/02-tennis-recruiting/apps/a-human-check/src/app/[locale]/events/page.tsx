import { getFormatter, getTranslations } from "next-intl/server";
import { createEvent } from "@/app/[locale]/social-actions";
import { FormError } from "@/components/FormError";
import { btn, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { paren } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function EventsPage({ params, searchParams }: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const { supabase, profile, recruiter } = await requireSession(locale);
  const t = await getTranslations("events");
  const format = await getFormatter();

  const [{ data: events }, { data: parts }] = await Promise.all([
    supabase.from("events").select("*").order("starts_at"),
    supabase.from("event_participants").select("event_id"),
  ]);
  const counts = new Map<string, number>();
  (parts ?? []).forEach((p) => counts.set(p.event_id, (counts.get(p.event_id) ?? 0) + 1));
  const canCreate = profile.role === "admin" || recruiter?.verification_status === "approved";

  return (
    <div className="space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      <div className="grid gap-4 md:grid-cols-2">
        {(events ?? []).map((e) => (
          <Link key={e.id} href={`/events/${e.id}`}>
            <Card className="h-full hover:border-brand">
              <p className="text-xs font-medium text-brand">
                {format.dateTimeRange(new Date(e.starts_at), new Date(e.ends_at), { dateStyle: "medium" })}
              </p>
              <p className="mt-1 font-semibold">{e.title}</p>
              <p className="mt-1 text-sm text-gray-600">{e.organizer_name}</p>
              <p className="text-sm text-gray-600">📍 {e.venue}{paren(locale, e.city)}</p>
              <p className="mt-2 text-xs text-gray-500">{t("participants", { n: counts.get(e.id) ?? 0 })}</p>
            </Card>
          </Link>
        ))}
      </div>

      {canCreate ? (
        <Card>
          <h2 id="new" className="font-semibold">{t("create")}</h2>
          <p className="mb-3 mt-1 text-sm text-gray-600">{t("createNote")}</p>
          <form action={createEvent} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="locale" value={locale} />
            <div className="sm:col-span-2">
              <label className={label} htmlFor="title">{t("eventTitle")}</label>
              <input className={input} id="title" name="title" required />
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="organizer_name">{t("organizer")}</label>
              <input className={input} id="organizer_name" name="organizer_name" required />
            </div>
            <div>
              <label className={label} htmlFor="starts_at">{t("startsAt")}</label>
              <input className={input} id="starts_at" name="starts_at" type="datetime-local" required />
            </div>
            <div>
              <label className={label} htmlFor="ends_at">{t("endsAt")}</label>
              <input className={input} id="ends_at" name="ends_at" type="datetime-local" required />
            </div>
            <div>
              <label className={label} htmlFor="venue">{t("venue")}</label>
              <input className={input} id="venue" name="venue" required />
            </div>
            <div>
              <label className={label} htmlFor="city">{t("city")}</label>
              <input className={input} id="city" name="city" required placeholder="東京都" />
            </div>
            <div>
              <label className={label} htmlFor="description_ja">{t("descriptionJa")}</label>
              <textarea className={input} id="description_ja" name="description_ja" rows={3} />
            </div>
            <div>
              <label className={label} htmlFor="description_en">{t("descriptionEn")}</label>
              <textarea className={input} id="description_en" name="description_en" rows={3} />
            </div>
            <p className="text-xs text-gray-500 sm:col-span-2">{t("jstNote")}</p>
            <button className={`${btn} sm:col-span-2`}>{t("createSubmit")}</button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
