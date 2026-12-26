import { getTranslations } from "next-intl/server";
import { GENDERS, HANDEDNESS, PLAY_STYLES, PREFECTURES, SCHOOL_LEVELS } from "@/lib/labels";
import type { Database } from "@/lib/supabase/database.types";

type Player = Partial<Database["public"]["Tables"]["players"]["Row"]>;

// 選手プロフィールの入力欄（初回登録と編集で共通）
export async function PlayerFields({ p = {} }: { p?: Player }) {
  const t = await getTranslations();
  const thisYear = new Date().getFullYear();
  const gradYears = Array.from({ length: 10 }, (_, i) => thisYear - 3 + i);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">{t("profile.basics")}</h2>
        <div>
          <label className="label" htmlFor="name_ja">{t("player.nameJa")}</label>
          <input id="name_ja" name="name_ja" defaultValue={p.name_ja ?? ""} className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="name_en">{t("player.nameEn")}</label>
          <input id="name_en" name="name_en" defaultValue={p.name_en ?? ""} className="input" placeholder="Taro Yamada" required />
        </div>
        <div>
          <label className="label" htmlFor="gender">{t("player.gender")}</label>
          <select id="gender" name="gender" defaultValue={p.gender ?? ""} className="input" required>
            <option value="" disabled>—</option>
            {GENDERS.map((g) => <option key={g} value={g}>{t(`gender.${g}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="birth_date">{t("player.birthDate")}</label>
          <input id="birth_date" name="birth_date" type="date" defaultValue={p.birth_date ?? ""} className="input" required />
          <p className="mt-1 text-xs text-neutral-500">{t("player.birthDateNote")}</p>
        </div>
        <div>
          <label className="label" htmlFor="school_level">{t("player.schoolLevel")}</label>
          <select id="school_level" name="school_level" defaultValue={p.school_level ?? "high_school"} className="input">
            {SCHOOL_LEVELS.map((s) => <option key={s} value={s}>{t(`schoolLevel.${s}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="grad_year">{t("player.gradYear")}</label>
          <select id="grad_year" name="grad_year" defaultValue={p.grad_year ?? thisYear + 2} className="input" required>
            {gradYears.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <p className="mt-1 text-xs text-neutral-500">{t("player.gradYearNote")}</p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">{t("profile.schoolAndPrivacy")}</h2>
        <div>
          <label className="label" htmlFor="school_name">{t("player.school")}</label>
          <input id="school_name" name="school_name" defaultValue={p.school_name ?? ""} className="input" />
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" name="show_school" defaultChecked={p.show_school ?? false} />
            {t("player.showSchool")}
          </label>
        </div>
        <div>
          <label className="label" htmlFor="region">{t("player.region")}</label>
          <select id="region" name="region" defaultValue={p.region ?? ""} className="input">
            <option value="">—</option>
            {PREFECTURES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" name="show_region" defaultChecked={p.show_region ?? true} />
            {t("player.showRegion")}
          </label>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <h2 className="font-bold sm:col-span-3">{t("profile.tennis")}</h2>
        <div>
          <label className="label" htmlFor="handedness">{t("player.handedness")}</label>
          <select id="handedness" name="handedness" defaultValue={p.handedness ?? ""} className="input">
            <option value="">—</option>
            {HANDEDNESS.map((h) => <option key={h} value={h}>{t(`handedness.${h}`)}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="play_style">{t("player.playStyle")}</label>
          <select id="play_style" name="play_style" defaultValue={p.play_style ?? ""} className="input">
            <option value="">—</option>
            {PLAY_STYLES.map((s) => <option key={s} value={s}>{t(`playStyle.${s}`)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="utr">{t("player.utr")}</label>
          <input id="utr" name="utr" type="number" step="0.01" min="1" max="16.5" defaultValue={p.utr ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="jta_rank">{t("player.jta")}</label>
          <input id="jta_rank" name="jta_rank" type="number" min="1" defaultValue={p.jta_rank ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="video_url">{t("player.video")}</label>
          <input id="video_url" name="video_url" type="url" defaultValue={p.video_url ?? ""} className="input" placeholder="https://" />
        </div>
        <div className="sm:col-span-3">
          <label className="label" htmlFor="results">{t("player.results")}</label>
          <textarea id="results" name="results" rows={3} defaultValue={p.results ?? ""} className="input" />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <h2 className="font-bold sm:col-span-3">{t("profile.academics")}</h2>
        <div>
          <label className="label" htmlFor="gpa">{t("player.gpa")}</label>
          <input id="gpa" name="gpa" type="number" step="0.01" min="0" max="5" defaultValue={p.gpa ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="toefl">{t("player.toefl")}</label>
          <input id="toefl" name="toefl" type="number" min="0" max="120" defaultValue={p.toefl ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="eiken">{t("player.eiken")}</label>
          <input id="eiken" name="eiken" defaultValue={p.eiken ?? ""} className="input" />
        </div>
        <div className="sm:col-span-3">
          <label className="label" htmlFor="bio">{t("player.bio")}</label>
          <textarea id="bio" name="bio" rows={3} defaultValue={p.bio ?? ""} className="input" />
        </div>
      </section>
    </div>
  );
}
