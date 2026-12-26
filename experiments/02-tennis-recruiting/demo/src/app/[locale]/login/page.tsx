import { getTranslations } from "next-intl/server";
import { signInAsDemo } from "@/app/[locale]/auth-actions";
import { FormError } from "@/components/FormError";
import { btn, Card, PageTitle } from "@/components/ui";
import { demoAccounts } from "@/lib/demo-accounts";

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("login");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      {demoAccounts.map(({ key }) => (
        <Card key={key}>
          <form action={signInAsDemo} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="account" value={key} />
            <div>
              <h2 className="font-semibold">{t(`accounts.${key}.name`)}</h2>
              <p className="mt-1 text-sm text-gray-600">{t(`accounts.${key}.try`)}</p>
            </div>
            <button className={`${btn} shrink-0`}>{t("submit")}</button>
          </form>
        </Card>
      ))}
    </div>
  );
}
