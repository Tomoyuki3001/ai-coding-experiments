import { getTranslations } from "next-intl/server";
import { Card, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default async function SignupChooserPage() {
  const t = await getTranslations("signup");
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle sub={t("chooseSub")}>{t("chooseTitle")}</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/signup/player">
          <Card className="h-full hover:border-brand">
            <h2 className="text-lg font-semibold">🎾 {t("player")}</h2>
            <p className="mt-2 text-sm text-gray-600">{t("playerBody")}</p>
          </Card>
        </Link>
        <Link href="/signup/recruiter">
          <Card className="h-full hover:border-brand">
            <h2 className="text-lg font-semibold">🏫 {t("recruiter")}</h2>
            <p className="mt-2 text-sm text-gray-600">{t("recruiterBody")}</p>
          </Card>
        </Link>
      </div>
      <p className="mt-6 text-sm text-gray-600">{t("guardianNote")}</p>
    </div>
  );
}
