import { getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";
import { updateContactRule } from "../actions";

type Rule = { years_before_grad: number; month: number; day: number };

export default async function AdminSettingsPage({ params, searchParams }: PageProps<"/[locale]/admin/settings">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase } = await requireSession(locale, ["admin"]);
  const t = await getTranslations("admin");

  const { data } = await supabase.from("app_settings").select("key, value");
  const rule = (data?.find((d) => d.key === "contact_open_rule")?.value ?? { years_before_grad: 2, month: 6, day: 15 }) as Rule;
  const adultAge = data?.find((d) => d.key === "adult_age")?.value as number | undefined;
  const examples = [2027, 2028, 2029, 2030];
  const { data: exampleDates } = await supabase.rpc("contact_open_date_for", { grad_year: examples[2] });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle sub={t("settingsSub")}>{t("settingsTitle")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}
      <Card>
        <h2 className="font-semibold">{t("ruleTitle")}</h2>
        <p className="mt-1 text-sm text-gray-600">{t("ruleBody")}</p>
        <form action={updateContactRule} className="mt-4 grid gap-4 sm:grid-cols-4 sm:items-end">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="years_before_grad">{t("yearsBefore")}</label>
            <input className={input} id="years_before_grad" name="years_before_grad" type="number" min={0} max={6} defaultValue={rule.years_before_grad} />
          </div>
          <div>
            <label className={label} htmlFor="month">{t("month")}</label>
            <input className={input} id="month" name="month" type="number" min={1} max={12} defaultValue={rule.month} />
          </div>
          <div>
            <label className={label} htmlFor="day">{t("day")}</label>
            <input className={input} id="day" name="day" type="number" min={1} max={28} defaultValue={rule.day} />
          </div>
          <button className={btn}>{t("save")}</button>
        </form>
        <p className="mt-4 rounded bg-gray-50 p-3 text-sm">
          {t("ruleExample", { year: examples[2], date: exampleDates ?? "-" })}
        </p>
      </Card>
      <Card>
        <h2 className="font-semibold">{t("adultAge")}</h2>
        <p className="mt-1 text-sm text-gray-600">{t("adultAgeBody", { age: adultAge ?? 18 })}</p>
      </Card>
    </div>
  );
}
