import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { PlayerCard } from "@/components/cards";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const num = (v: string) => (v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

export default async function PlayersPage(props: PageProps<"/players">) {
  const sp = await props.searchParams;
  const { supabase } = await requireViewer();
  const { t } = await getDict();

  const gender = one(sp.gender);
  const year = one(sp.year);
  const utrMin = one(sp.utr_min);
  const utrMax = one(sp.utr_max);
  // PostgREST のフィルタ構文に使われる記号は取り除く
  const keyword = one(sp.q).replace(/[,()%*\\.:"']/g, " ").trim().slice(0, 50);

  let query = supabase
    .from("player_profiles")
    .select("*, profile:profiles!inner(display_name, display_name_en, bio), commitment:player_commitments(university)")
    .eq("is_public", true)
    .order("utr", { ascending: false, nullsFirst: false })
    .limit(60);
  if (gender === "male" || gender === "female") query = query.eq("gender", gender);
  if (num(year) != null) query = query.eq("graduation_year", num(year)!);
  if (num(utrMin) != null) query = query.gte("utr", num(utrMin)!);
  if (num(utrMax) != null) query = query.lte("utr", num(utrMax)!);
  if (keyword) {
    query = query.or(
      ["school", "prefecture", "achievements", "intended_major", "jta_ranking"].map((c) => `${c}.ilike.%${keyword}%`).join(","),
    );
  }
  const { data: players } = await query;
  const thisYear = new Date().getFullYear();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{t.search.title}</h1>
      <form className="card grid gap-3 sm:grid-cols-6 sm:items-end">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="q">{t.search.keyword}</label>
          <input id="q" name="q" defaultValue={one(sp.q)} className="input" placeholder={`${t.player.school}, ${t.player.prefecture}…`} />
        </div>
        <div>
          <label className="label" htmlFor="gender">{t.player.gender}</label>
          <select id="gender" name="gender" defaultValue={gender} className="input">
            <option value="">{t.search.any}</option>
            <option value="male">{t.player.male}</option>
            <option value="female">{t.player.female}</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="year">{t.player.gradYear}</label>
          <select id="year" name="year" defaultValue={year} className="input">
            <option value="">{t.search.any}</option>
            {Array.from({ length: 6 }, (_, i) => thisYear + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="utr_min">{t.search.utrMin}</label>
          <input id="utr_min" name="utr_min" type="number" step="0.5" min="1" max="16.5" defaultValue={utrMin} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="utr_max">{t.search.utrMax}</label>
          <input id="utr_max" name="utr_max" type="number" step="0.5" min="1" max="16.5" defaultValue={utrMax} className="input" />
        </div>
        <button className="btn sm:col-span-6 sm:justify-self-end">{t.common.search}</button>
      </form>
      <p className="text-sm text-stone-500">{players?.length ?? 0} {t.search.results}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(players ?? []).map((p) => (
          <PlayerCard key={p.id} player={p} profile={p.profile} commitment={p.commitment} t={t} />
        ))}
      </div>
    </div>
  );
}
