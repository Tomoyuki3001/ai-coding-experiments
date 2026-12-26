import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, PageTitle } from "@/components/ui";
import { PlayerCard } from "@/components/PlayerCard";
import { GENDERS, HANDEDNESS, PLAY_STYLES, PREFECTURES, SCHOOL_LEVELS } from "@/lib/labels";

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : "";
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireViewer(["recruiter", "admin"]);
  const t = await getTranslations();

  const f = {
    grad_from: str(sp.grad_from),
    grad_to: str(sp.grad_to),
    gender: str(sp.gender),
    utr_min: str(sp.utr_min),
    utr_max: str(sp.utr_max),
    handedness: str(sp.handedness),
    play_style: str(sp.play_style),
    toefl_min: str(sp.toefl_min),
    region: str(sp.region),
    school_level: str(sp.school_level),
    contact_open: str(sp.contact_open),
    sort: str(sp.sort) || "utr",
    q: str(sp.q),
  };

  let query = supabase.from("player_directory").select("*");
  if (f.grad_from) query = query.gte("grad_year", Number(f.grad_from));
  if (f.grad_to) query = query.lte("grad_year", Number(f.grad_to));
  if ((GENDERS as readonly string[]).includes(f.gender)) query = query.eq("gender", f.gender);
  if (f.utr_min) query = query.gte("utr", Number(f.utr_min));
  if (f.utr_max) query = query.lte("utr", Number(f.utr_max));
  if ((HANDEDNESS as readonly string[]).includes(f.handedness)) query = query.eq("handedness", f.handedness);
  if ((PLAY_STYLES as readonly string[]).includes(f.play_style)) query = query.eq("play_style", f.play_style);
  if (f.toefl_min) query = query.gte("toefl", Number(f.toefl_min));
  if ((PREFECTURES as readonly string[]).includes(f.region)) query = query.eq("region", f.region);
  if ((SCHOOL_LEVELS as readonly string[]).includes(f.school_level)) query = query.eq("school_level", f.school_level);
  if (f.contact_open === "1") query = query.lte("contact_open_date", new Date().toISOString().slice(0, 10));
  if (f.q) {
    // 名前の部分一致。PostgREST の or 構文を壊す文字は取り除く
    const q = f.q.replace(/[,()*%]/g, "").slice(0, 40);
    if (q) query = query.or(`display_name.ilike.*${q}*,name_en.ilike.*${q}*`);
  }
  query =
    f.sort === "toefl"
      ? query.order("toefl", { ascending: false, nullsFirst: false })
      : f.sort === "grad"
        ? query.order("grad_year", { ascending: true })
        : query.order("utr", { ascending: false, nullsFirst: false });

  const [{ data: players }, { data: watch }] = await Promise.all([
    query.limit(100),
    profile.role === "recruiter"
      ? supabase.from("watchlist").select("player_id").eq("recruiter_id", user.id)
      : Promise.resolve({ data: [] as { player_id: string }[] }),
  ]);
  const saved = new Set((watch ?? []).map((w) => w.player_id));
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 8 }, (_, i) => thisYear - 2 + i);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  const back = `/search${qs ? `?${qs}` : ""}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <form className="card h-fit space-y-4 text-sm lg:sticky lg:top-20">
        <h2 className="font-bold">{t("search.filters")}</h2>
        <div>
          <label className="label" htmlFor="q">{t("search.name")}</label>
          <input id="q" name="q" defaultValue={f.q} className="input" />
        </div>
        <div>
          <span className="label">{t("player.gradYear")}</span>
          <div className="flex items-center gap-1">
            <select name="grad_from" defaultValue={f.grad_from} className="input" aria-label={t("search.from")}>
              <option value="">—</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <span>〜</span>
            <select name="grad_to" defaultValue={f.grad_to} className="input" aria-label={t("search.to")}>
              <option value="">—</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div>
          <span className="label">UTR</span>
          <div className="flex items-center gap-1">
            <input name="utr_min" type="number" step="0.1" min="1" max="16.5" defaultValue={f.utr_min} placeholder="min" className="input" aria-label="UTR min" />
            <span>〜</span>
            <input name="utr_max" type="number" step="0.1" min="1" max="16.5" defaultValue={f.utr_max} placeholder="max" className="input" aria-label="UTR max" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="gender">{t("player.gender")}</label>
          <select id="gender" name="gender" defaultValue={f.gender} className="input">
            <option value="">{t("search.any")}</option>
            {GENDERS.map((g) => <option key={g} value={g}>{t(`gender.${g}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="handedness">{t("player.handedness")}</label>
          <select id="handedness" name="handedness" defaultValue={f.handedness} className="input">
            <option value="">{t("search.any")}</option>
            {HANDEDNESS.map((h) => <option key={h} value={h}>{t(`handedness.${h}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="play_style">{t("player.playStyle")}</label>
          <select id="play_style" name="play_style" defaultValue={f.play_style} className="input">
            <option value="">{t("search.any")}</option>
            {PLAY_STYLES.map((s) => <option key={s} value={s}>{t(`playStyle.${s}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="toefl_min">{t("search.toeflMin")}</label>
          <input id="toefl_min" name="toefl_min" type="number" min="0" max="120" defaultValue={f.toefl_min} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="school_level">{t("player.schoolLevel")}</label>
          <select id="school_level" name="school_level" defaultValue={f.school_level} className="input">
            <option value="">{t("search.any")}</option>
            {SCHOOL_LEVELS.map((s) => <option key={s} value={s}>{t(`schoolLevel.${s}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="region">{t("player.region")}</label>
          <select id="region" name="region" defaultValue={f.region} className="input">
            <option value="">{t("search.any")}</option>
            {PREFECTURES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="contact_open" value="1" defaultChecked={f.contact_open === "1"} />
          {t("search.contactOpenOnly")}
        </label>
        <div>
          <label className="label" htmlFor="sort">{t("search.sort")}</label>
          <select id="sort" name="sort" defaultValue={f.sort} className="input">
            <option value="utr">{t("search.sortUtr")}</option>
            <option value="toefl">{t("search.sortToefl")}</option>
            <option value="grad">{t("search.sortGrad")}</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="btn-primary flex-1">{t("common.search")}</button>
          <a href="/search" className="btn-secondary">{t("search.reset")}</a>
        </div>
      </form>

      <div className="space-y-3">
        <PageTitle sub={t("search.sub")}>{t("search.title")}</PageTitle>
        <p className="text-sm text-neutral-600">{t("search.count", { count: players?.length ?? 0 })}</p>
        {players && players.length > 0 ? (
          players.map((p) => (
            <PlayerCard key={p.id} p={p} back={back} watch={profile.role === "recruiter" ? { saved: saved.has(p.id ?? "") } : undefined} />
          ))
        ) : (
          <Empty>{t("search.noResults")}</Empty>
        )}
      </div>
    </div>
  );
}
