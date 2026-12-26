import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { toggleWatchlist } from "@/app/social-actions";
import { formatDate, gradeKey } from "@/lib/labels";
import { Pill } from "./ui";

export type DirectoryPlayer = {
  id: string | null;
  display_name: string | null;
  name_en: string | null;
  grad_year: number | null;
  school_level: string | null;
  school_name: string | null;
  region: string | null;
  gender: string | null;
  handedness: string | null;
  play_style: string | null;
  utr: number | null;
  jta_rank: number | null;
  toefl: number | null;
  gpa: number | null;
  is_minor: boolean | null;
  contact_open_date: string | null;
  committed_university_name?: string | null;
  committed_university_name_ja?: string | null;
};

// 検索結果・ウォッチリスト・イベント参加者で使う選手の行
export async function PlayerCard({
  p,
  watch,
  back,
  eventId,
  children,
}: {
  p: DirectoryPlayer;
  watch?: { saved: boolean };
  back: string;
  eventId?: string;
  children?: React.ReactNode;
}) {
  const t = await getTranslations();
  const locale = await getLocale();
  const open = p.contact_open_date ? new Date(p.contact_open_date) <= new Date() : false;
  const committedName = locale === "ja" && p.committed_university_name_ja ? p.committed_university_name_ja : p.committed_university_name;

  return (
    <div className="card flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1 space-y-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <Link href={`/users/${p.id}`} className="text-lg font-bold hover:text-court">
            {locale === "en" && p.name_en ? p.name_en : p.display_name}
          </Link>
          {locale !== "en" && p.name_en && <span className="text-sm text-neutral-500">{p.name_en}</span>}
          {p.is_minor && <Pill tone="amber">{t("player.minor")}</Pill>}
          {committedName && <Pill tone="emerald">{t("player.committed", { university: committedName })}</Pill>}
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {p.grad_year && (
            <Pill tone="court">
              {t("player.classOf", { year: p.grad_year })}
              {p.school_level === "high_school" && ` · ${t(`grade.${gradeKey(p.grad_year)}`)}`}
              {p.school_level === "university" && ` · ${t("schoolLevel.university")}`}
            </Pill>
          )}
          {p.utr != null && <Pill>UTR {Number(p.utr).toFixed(2)}</Pill>}
          {p.jta_rank != null && <Pill>JTA #{p.jta_rank}</Pill>}
          {p.handedness && <Pill>{t(`handedness.${p.handedness}`)}</Pill>}
          {p.play_style && <Pill>{t(`playStyle.${p.play_style}`)}</Pill>}
          {p.toefl != null && <Pill>TOEFL {p.toefl}</Pill>}
          {p.gpa != null && <Pill>GPA {Number(p.gpa).toFixed(2)}</Pill>}
          {p.gender && <Pill>{t(`gender.${p.gender}`)}</Pill>}
        </div>
        <p className="text-xs text-neutral-600">
          {[p.region ?? t("common.notPublic"), p.school_name].filter(Boolean).join(" · ")}
        </p>
        {p.contact_open_date && !committedName && (
          <p className={`text-xs font-medium ${open ? "text-emerald-700" : "text-amber-700"}`}>
            {open
              ? t("contact.openSince", { date: formatDate(p.contact_open_date, locale) })
              : t("contact.opensOn", { date: formatDate(p.contact_open_date, locale) })}
          </p>
        )}
        {children}
      </div>
      {watch && (
        <form action={toggleWatchlist}>
          <input type="hidden" name="player_id" value={p.id ?? ""} />
          <input type="hidden" name="saved" value={watch.saved ? "1" : "0"} />
          <input type="hidden" name="back" value={back} />
          {eventId && <input type="hidden" name="event_id" value={eventId} />}
          <button className={watch.saved ? "btn-secondary" : "btn-primary"}>
            {watch.saved ? `★ ${t("watchlist.saved")}` : `☆ ${t("watchlist.save")}`}
          </button>
        </form>
      )}
    </div>
  );
}
