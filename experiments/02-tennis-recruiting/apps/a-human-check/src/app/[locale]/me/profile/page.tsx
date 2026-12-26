import { getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { Alert, btn, btnDanger, btnSecondary, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";
import { addResult, deleteResult, updatePlayerProfile } from "../actions";

export default async function MyProfilePage({ params, searchParams }: PageProps<"/[locale]/me/profile">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase, player, userId } = await requireSession(locale, ["player"]);
  const t = await getTranslations("myProfile");
  const tp = await getTranslations("player");
  if (!player) return null;

  const { data: results } = await supabase
    .from("player_results")
    .select("*")
    .eq("player_id", userId)
    .order("held_on", { ascending: false });

  const visibility = [
    { name: "show_school", checked: player.show_school },
    { name: "show_region", checked: player.show_region },
    { name: "show_academics", checked: player.show_academics },
    { name: "show_birth_year", checked: player.show_birth_year },
  ] as const;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}
      {player.verification_status === "approved" ? (
        <p className="text-sm">
          <Link href={`/players/${userId}`} className="text-brand underline">{t("preview")}</Link>
        </p>
      ) : (
        <Alert tone="warning">{t("notPublic")}</Alert>
      )}

      <form action={updatePlayerProfile} className="space-y-5">
        <input type="hidden" name="locale" value={locale} />
        <Card>
          <h2 className="mb-4 font-semibold">{t("basic")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="name_ja">{t("nameJa")}</label>
              <input className={input} id="name_ja" name="name_ja" defaultValue={player.name_ja} required />
            </div>
            <div>
              <label className={label} htmlFor="name_en">{t("nameEn")}</label>
              <input className={input} id="name_en" name="name_en" defaultValue={player.name_en} required />
            </div>
            <div>
              <label className={label} htmlFor="school_name">{t("schoolName")}</label>
              <input className={input} id="school_name" name="school_name" defaultValue={player.school_name ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="region">{t("region")}</label>
              <input className={input} id="region" name="region" defaultValue={player.region ?? ""} placeholder="東京都" />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            {t("lockedFields", { year: player.grad_year, birth: player.birth_date })}
          </p>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">{tp("stats")}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={label} htmlFor="handedness">{tp("handedness")}</label>
              <select className={input} id="handedness" name="handedness" defaultValue={player.handedness ?? ""}>
                <option value="">-</option>
                <option value="right">{tp("hand.right")}</option>
                <option value="left">{tp("hand.left")}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="play_style">{tp("playStyle")}</label>
              <select className={input} id="play_style" name="play_style" defaultValue={player.play_style ?? ""}>
                <option value="">-</option>
                {(["aggressive_baseliner", "counter_puncher", "all_court", "serve_and_volley"] as const).map((s) => (
                  <option key={s} value={s}>{tp(`style.${s}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="utr">UTR</label>
              <input className={input} id="utr" name="utr" type="number" step="0.01" min={1} max={16.5} defaultValue={player.utr ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="jta_rank">{tp("jta")}</label>
              <input className={input} id="jta_rank" name="jta_rank" type="number" min={1} defaultValue={player.jta_rank ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="gpa">{t("gpa")}</label>
              <input className={input} id="gpa" name="gpa" type="number" step="0.01" min={0} max={4} defaultValue={player.gpa ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="toefl_ibt">TOEFL iBT</label>
              <input className={input} id="toefl_ibt" name="toefl_ibt" type="number" min={0} max={120} defaultValue={player.toefl_ibt ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="ielts">IELTS</label>
              <input className={input} id="ielts" name="ielts" type="number" step="0.5" min={0} max={9} defaultValue={player.ielts ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="eiken">{tp("eiken")}</label>
              <input className={input} id="eiken" name="eiken" defaultValue={player.eiken ?? ""} placeholder="準1級" />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">{t("bioVideos")}</h2>
          <div className="space-y-4">
            <div>
              <label className={label} htmlFor="bio_ja">{t("bioJa")}</label>
              <textarea className={input} id="bio_ja" name="bio_ja" rows={3} defaultValue={player.bio_ja ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="bio_en">{t("bioEn")}</label>
              <textarea className={input} id="bio_en" name="bio_en" rows={3} defaultValue={player.bio_en ?? ""} />
            </div>
            <div>
              <label className={label} htmlFor="video_urls">{tp("videos")}</label>
              <textarea className={input} id="video_urls" name="video_urls" rows={3} defaultValue={(player.video_urls ?? []).join("\n")} placeholder="https://www.youtube.com/watch?v=..." />
              <p className="mt-1 text-xs text-gray-500">{t("videosHelp")}</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold">{t("visibility")}</h2>
          <p className="mb-3 mt-1 text-sm text-gray-600">{t("visibilityBody")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {visibility.map((v) => (
              <label key={v.name} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={v.name} defaultChecked={v.checked} />
                {t(`vis.${v.name}`)}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-500">{t("alwaysHidden")}</p>
        </Card>

        <button className={`${btn} w-full`}>{t("save")}</button>
      </form>

      <Card>
        <h2 id="results" className="mb-3 font-semibold">{tp("results")}</h2>
        <ul className="divide-y divide-gray-100 text-sm">
          {(results ?? []).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2">
              <span>
                {r.held_on} {r.tournament_name} {r.category ? `/ ${r.category}` : ""} — <b>{r.result}</b>
              </span>
              <form action={deleteResult}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={r.id} />
                <button className={btnDanger}>{t("delete")}</button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addResult} className="mt-4 grid gap-3 sm:grid-cols-5 sm:items-end">
          <input type="hidden" name="locale" value={locale} />
          <div className="sm:col-span-2">
            <label className={label} htmlFor="tournament_name">{t("tournament")}</label>
            <input className={input} id="tournament_name" name="tournament_name" required />
          </div>
          <div>
            <label className={label} htmlFor="held_on">{t("heldOn")}</label>
            <input className={input} id="held_on" name="held_on" type="date" required />
          </div>
          <div>
            <label className={label} htmlFor="category">{t("category")}</label>
            <input className={input} id="category" name="category" placeholder="U18" />
          </div>
          <div>
            <label className={label} htmlFor="result">{t("result")}</label>
            <input className={input} id="result" name="result" required placeholder="ベスト8" />
          </div>
          <button className={`${btnSecondary} sm:col-span-5`}>{t("addResult")}</button>
        </form>
      </Card>
    </div>
  );
}
