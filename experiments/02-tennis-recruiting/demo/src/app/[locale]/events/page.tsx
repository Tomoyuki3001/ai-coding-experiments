import { getFormatter, getTranslations } from "next-intl/server";
import { Card, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { paren } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function EventsPage({ params }: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  const { supabase } = await requireSession(locale);
  const t = await getTranslations("events");
  const format = await getFormatter();

  const [{ data: events }, { data: parts }] = await Promise.all([
    supabase.from("events").select("*").order("starts_at"),
    supabase.from("event_participants").select("event_id"),
  ]);
  const counts = new Map<string, number>();
  (parts ?? []).forEach((p) => counts.set(p.event_id, (counts.get(p.event_id) ?? 0) + 1));

  return (
    <div className="space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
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

    </div>
  );
}
