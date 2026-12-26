import { getTranslations } from "next-intl/server";
import { CommitmentBadge } from "@/components/CommitmentBadge";
import { ContactBadge } from "@/components/ContactBadge";
import { Alert, Badge, btn, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateForList } from "@/lib/contact";
import { requireSession } from "@/lib/session";

type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

export default async function SearchPage({ params, searchParams }: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  const sp = (await searchParams) as SP;
  const { supabase, recruiter } = await requireSession(locale, ["recruiter", "admin"]);
  const t = await getTranslations("search");
  const tp = await getTranslations("player");
  const verified = recruiter?.verification_status === "approved";
  const viewer = { verified, universityId: recruiter?.university_id ?? null };

  let q = supabase.from("player_directory").select("*");
  const gradYear = one(sp, "grad_year");
  const utrMin = one(sp, "utr_min");
  const utrMax = one(sp, "utr_max");
  const hand = one(sp, "handedness");
  const style = one(sp, "play_style");
  const toeflMin = one(sp, "toefl_min");
  const level = one(sp, "school_level");
  const contactable = one(sp, "contactable");
  const eventId = one(sp, "event");
  const sort = one(sp, "sort") || "utr";

  if (gradYear) q = q.eq("grad_year", Number(gradYear));
  if (utrMin) q = q.gte("utr", Number(utrMin));
  if (utrMax) q = q.lte("utr", Number(utrMax));
  if (hand === "right" || hand === "left") q = q.eq("handedness", hand);
  if (style === "aggressive_baseliner" || style === "counter_puncher" || style === "all_court" || style === "serve_and_volley")
    q = q.eq("play_style", style);
  if (toeflMin) q = q.gte("toefl_ibt", Number(toeflMin));
  if (level === "junior_high" || level === "high_school" || level === "university") q = q.eq("school_level", level);
  if (contactable === "1") q = q.lte("contact_open_date", new Date().toISOString().slice(0, 10));
  if (eventId) {
    const { data: ep } = await supabase.from("event_participants").select("player_id").eq("event_id", eventId);
    q = q.in("id", (ep ?? []).map((e) => e.player_id));
  }
  q = sort === "grad_year" ? q.order("grad_year").order("utr", { ascending: false }) : q.order("utr", { ascending: false, nullsFirst: false });

  const [{ data: players }, { data: events }, { data: watch }] = await Promise.all([
    q.limit(100),
    supabase.from("events").select("id, title").order("starts_at"),
    supabase.from("watchlist_items").select("player_id"),
  ]);
  const watched = new Set((watch ?? []).map((w) => w.player_id));
  const thisYear = new Date().getFullYear();

  return (
    <div className="space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      {!verified && recruiter ? <Alert tone="warning">{t("notVerified")}</Alert> : null}

      <Card>
        <form className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <label className={label} htmlFor="grad_year">{t("gradYear")}</label>
            <select className={input} id="grad_year" name="grad_year" defaultValue={gradYear}>
              <option value="">{t("any")}</option>
              {[0, 1, 2, 3, 4].map((d) => (
                <option key={d} value={thisYear + d}>{thisYear + d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>UTR</label>
            <div className="flex gap-1">
              <input className={input} name="utr_min" type="number" step="0.5" placeholder="min" defaultValue={utrMin} />
              <input className={input} name="utr_max" type="number" step="0.5" placeholder="max" defaultValue={utrMax} />
            </div>
          </div>
          <div>
            <label className={label} htmlFor="handedness">{tp("handedness")}</label>
            <select className={input} id="handedness" name="handedness" defaultValue={hand}>
              <option value="">{t("any")}</option>
              <option value="right">{tp("hand.right")}</option>
              <option value="left">{tp("hand.left")}</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="play_style">{tp("playStyle")}</label>
            <select className={input} id="play_style" name="play_style" defaultValue={style}>
              <option value="">{t("any")}</option>
              {(["aggressive_baseliner", "counter_puncher", "all_court", "serve_and_volley"] as const).map((s) => (
                <option key={s} value={s}>{tp(`style.${s}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="toefl_min">{t("toeflMin")}</label>
            <input className={input} id="toefl_min" name="toefl_min" type="number" defaultValue={toeflMin} />
          </div>
          <div>
            <label className={label} htmlFor="school_level">{tp("schoolLevel")}</label>
            <select className={input} id="school_level" name="school_level" defaultValue={level}>
              <option value="">{t("any")}</option>
              {(["junior_high", "high_school", "university"] as const).map((s) => (
                <option key={s} value={s}>{tp(`level.${s}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="event">{t("event")}</label>
            <select className={input} id="event" name="event" defaultValue={eventId}>
              <option value="">{t("any")}</option>
              {(events ?? []).map((e) => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="sort">{t("sort")}</label>
            <select className={input} id="sort" name="sort" defaultValue={sort}>
              <option value="utr">{t("sortUtr")}</option>
              <option value="grad_year">{t("sortGrad")}</option>
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="contactable" value="1" defaultChecked={contactable === "1"} />
            {t("contactableOnly")}
          </label>
          <div className="self-end">
            <button className={`${btn} w-full`}>{t("submit")}</button>
          </div>
        </form>
      </Card>

      <p className="text-sm text-gray-600">{t("count", { n: players?.length ?? 0 })}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {(players ?? []).map((p) => (
          <Link key={p.id} href={`/players/${p.id}`}>
            <Card className="h-full hover:border-brand">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{locale === "ja" ? p.name_ja : p.name_en}</p>
                  <p className="text-xs text-gray-500">{locale === "ja" ? p.name_en : p.name_ja}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <ContactBadge state={contactStateForList(viewer, p)} />
                  <CommitmentBadge locale={locale} player={p} />
                  {watched.has(p.id!) ? <Badge color="blue">★ {t("watched")}</Badge> : null}
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div><dt className="text-xs text-gray-500">UTR</dt><dd className="font-semibold">{p.utr ?? "-"}</dd></div>
                <div><dt className="text-xs text-gray-500">{t("gradYear")}</dt><dd>{p.grad_year}</dd></div>
                <div><dt className="text-xs text-gray-500">TOEFL</dt><dd>{p.toefl_ibt ?? (p.ielts ? `IELTS ${p.ielts}` : "-")}</dd></div>
                <div><dt className="text-xs text-gray-500">{tp("handedness")}</dt><dd>{p.handedness ? tp(`hand.${p.handedness}`) : "-"}</dd></div>
                <div className="col-span-2"><dt className="text-xs text-gray-500">{tp("playStyle")}</dt><dd>{p.play_style ? tp(`style.${p.play_style}`) : "-"}</dd></div>
              </dl>
              <p className="mt-2 text-xs text-gray-500">
                {p.region ?? tp("hidden")} ・ {p.is_minor ? tp("minor") : tp("adult")}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
