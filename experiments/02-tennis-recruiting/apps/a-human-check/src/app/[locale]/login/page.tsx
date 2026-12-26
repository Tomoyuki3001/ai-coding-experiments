import { getTranslations } from "next-intl/server";
import { signIn } from "@/app/[locale]/auth-actions";
import { FormError } from "@/components/FormError";
import { btn, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";

const demoAccounts = [
  { email: "player04@demo.local", note: "player04" },
  { email: "player16@demo.local", note: "player16" },
  { email: "player30@demo.local", note: "player30" },
  { email: "coach.miller@pcu.edu", note: "miller" },
  { email: "d.kim@cmu-wa.edu", note: "kim" },
  { email: "guardian16@demo.local", note: "guardian16" },
  { email: "admin@demo.local", note: "admin" },
];

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("login");

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <Card>
        <PageTitle>{t("title")}</PageTitle>
        <form action={signIn} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <FormError code={error} />
          <div>
            <label className={label} htmlFor="email">{t("email")}</label>
            <input className={input} id="email" name="email" type="email" required autoComplete="username" />
          </div>
          <div>
            <label className={label} htmlFor="password">{t("password")}</label>
            <input className={input} id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <button className={`${btn} w-full`}>{t("submit")}</button>
        </form>
        <p className="mt-4 text-sm text-gray-600">
          {t("noAccount")} <Link href="/signup" className="text-brand underline">{t("signup")}</Link>
        </p>
      </Card>
      <Card className="bg-court">
        <h2 className="font-semibold">{t("demoTitle")}</h2>
        <p className="mt-1 text-sm text-gray-600">{t("demoPassword")}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {demoAccounts.map((a) => (
            <li key={a.email}>
              <code className="rounded bg-white px-1.5 py-0.5">{a.email}</code>
              <span className="ml-2 text-gray-600">{t(`demo.${a.note}`)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
