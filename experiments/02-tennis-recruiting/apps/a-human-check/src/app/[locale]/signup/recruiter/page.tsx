import { getTranslations } from "next-intl/server";
import { signUpRecruiter } from "@/app/[locale]/auth-actions";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { paren } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function SignupRecruiterPage({ params, searchParams }: PageProps<"/[locale]/signup/recruiter">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("signup");
  const supabase = await createClient();
  const { data: universities } = await supabase
    .from("universities")
    .select("id, name, name_ja, division, email_domains")
    .order("name");

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle sub={t("recruiterSub")}>{t("recruiterTitle")}</PageTitle>
      <Card>
        <form action={signUpRecruiter} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <FormError code={error} />
          <div>
            <label className={label} htmlFor="university_id">{t("university")}</label>
            <select className={input} id="university_id" name="university_id" required>
              {(universities ?? []).map((u) => (
                <option key={u.id} value={u.id}>
                  {locale === "ja" && u.name_ja ? u.name_ja : u.name}
                  {paren(locale, `${u.division} / @${u.email_domains.join(", @")}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="email">{t("officialEmail")}</label>
            <input className={input} id="email" name="email" type="email" required placeholder="coach@pcu.edu" />
            <p className="mt-1 text-xs text-gray-500">{t("officialEmailHelp")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="display_name">{t("displayName")}</label>
              <input className={input} id="display_name" name="display_name" required placeholder="Alex Smith" />
            </div>
            <div>
              <label className={label} htmlFor="title">{t("jobTitle")}</label>
              <input className={input} id="title" name="title" placeholder="Head Coach" />
            </div>
          </div>
          <div>
            <label className={label} htmlFor="password">{t("password")}</label>
            <input className={input} id="password" name="password" type="password" minLength={8} required />
          </div>
          <Alert>{t("recruiterFlowNote")}</Alert>
          <button className={`${btn} w-full`}>{t("submit")}</button>
        </form>
      </Card>
    </div>
  );
}
