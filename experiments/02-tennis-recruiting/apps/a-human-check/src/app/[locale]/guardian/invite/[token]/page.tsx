import { getTranslations } from "next-intl/server";
import { signUpGuardian } from "@/app/[locale]/auth-actions";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export default async function GuardianInvitePage({ params, searchParams }: PageProps<"/[locale]/guardian/invite/[token]">) {
  const { locale, token } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("guardianInvite");
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_guardian_invitation", { invite_token: token });
  const inv = data?.[0];

  if (!inv || inv.status !== "sent") {
    return (
      <div className="mx-auto max-w-xl">
        <PageTitle>{t("title")}</PageTitle>
        <Alert tone="error">{inv?.status === "accepted" ? t("alreadyAccepted") : t("invalid")}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle sub={t("sub", { name: locale === "ja" ? inv.player_name_ja : inv.player_name_en })}>{t("title")}</PageTitle>
      <Card>
        <form action={signUpGuardian} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="token" value={token} />
          <FormError code={error} />
          <Alert>{t("explain")}</Alert>
          <div>
            <label className={label} htmlFor="email">{t("email")}</label>
            <input className={`${input} bg-gray-50`} id="email" name="email" type="email" defaultValue={inv.guardian_email} readOnly />
          </div>
          <div>
            <label className={label} htmlFor="display_name">{t("displayName")}</label>
            <input className={input} id="display_name" name="display_name" required />
          </div>
          <div>
            <label className={label} htmlFor="password">{t("password")}</label>
            <input className={input} id="password" name="password" type="password" minLength={8} required />
          </div>
          <button className={`${btn} w-full`}>{t("submit")}</button>
        </form>
      </Card>
    </div>
  );
}
