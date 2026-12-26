import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, PageTitle, Pill } from "@/components/ui";
import { formatDate } from "@/lib/labels";

export default async function EventsPage() {
  const { supabase, profile } = await requireViewer();
  const t = await getTranslations("events");
  const locale = await getLocale();
  const { data: events } = await supabase
    .from("events")
    .select("*, event_participants(count)")
    .order("starts_at", { ascending: true });

  const now = new Date();
  const upcoming = (events ?? []).filter((e) => new Date(e.ends_at ?? e.starts_at) >= now);
  const past = (events ?? []).filter((e) => new Date(e.ends_at ?? e.starts_at) < now).reverse();

  function renderList(items: typeof upcoming) {
    if (!items.length) return <Empty>{t("none")}</Empty>;
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="card block hover:border-court">
            <p className="text-xs font-semibold text-court">
              {formatDate(e.starts_at, locale)}
              {e.ends_at && formatDate(e.ends_at, locale) !== formatDate(e.starts_at, locale) && ` – ${formatDate(e.ends_at, locale)}`}
            </p>
            <h2 className="mt-1 font-bold">{e.title}</h2>
            <p className="mt-1 text-sm text-neutral-600">{e.organizer}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <Pill>{[e.venue, e.city].filter(Boolean).join(" · ")}</Pill>
              <Pill tone="court">{t("participants", { count: e.event_participants[0]?.count ?? 0 })}</Pill>
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
        {profile.role !== "player" && <Link href="/events/new" className="btn-primary">{t("create")}</Link>}
      </div>
      <section className="space-y-3">
        <h2 className="font-bold">{t("upcoming")}</h2>
        {renderList(upcoming)}
      </section>
      <section className="space-y-3">
        <h2 className="font-bold">{t("past")}</h2>
        {renderList(past)}
      </section>
    </div>
  );
}
