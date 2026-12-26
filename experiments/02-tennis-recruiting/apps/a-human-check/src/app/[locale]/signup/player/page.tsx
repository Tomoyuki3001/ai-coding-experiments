import { getTranslations } from "next-intl/server";
import { signUpPlayer } from "@/app/[locale]/auth-actions";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";

export default async function SignupPlayerPage({ params, searchParams }: PageProps<"/[locale]/signup/player">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("signup");

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle sub={t("playerSub")}>{t("playerTitle")}</PageTitle>
      <Card>
        <form action={signUpPlayer} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <FormError code={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="name_ja">{t("nameJa")}</label>
              <input className={input} id="name_ja" name="name_ja" required placeholder="山田 太郎" />
            </div>
            <div>
              <label className={label} htmlFor="name_en">{t("nameEn")}</label>
              <input className={input} id="name_en" name="name_en" required placeholder="Taro Yamada" />
            </div>
          </div>
          <div>
            <label className={label} htmlFor="birth_date">{t("birthDate")}</label>
            <input className={input} id="birth_date" name="birth_date" type="date" required />
            <p className="mt-1 text-xs text-gray-500">{t("birthDateHelp")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="school_level">{t("schoolLevel")}</label>
              <select className={input} id="school_level" name="school_level" defaultValue="high_school">
                <option value="junior_high">{t("level.junior_high")}</option>
                <option value="high_school">{t("level.high_school")}</option>
                <option value="university">{t("level.university")}</option>
              </select>
            </div>
            <div>
              <label className={label} htmlFor="grade">{t("grade")}</label>
              <select className={input} id="grade" name="grade" defaultValue="1">
                {[1, 2, 3, 4].map((g) => (
                  <option key={g} value={g}>{t("gradeN", { n: g })}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={label} htmlFor="hs_grad_year">{t("hsGradYear")}</label>
            <input className={input} id="hs_grad_year" name="hs_grad_year" type="number" min={2000} max={2100} placeholder="2025" />
            <p className="mt-1 text-xs text-gray-500">{t("hsGradYearHelp")}</p>
          </div>
          <div>
            <label className={label} htmlFor="email">{t("email")}</label>
            <input className={input} id="email" name="email" type="email" required />
          </div>
          <div>
            <label className={label} htmlFor="password">{t("password")}</label>
            <input className={input} id="password" name="password" type="password" minLength={8} required />
          </div>
          <Alert>{t("playerFlowNote")}</Alert>
          <button className={`${btn} w-full`}>{t("submit")}</button>
        </form>
      </Card>
    </div>
  );
}
