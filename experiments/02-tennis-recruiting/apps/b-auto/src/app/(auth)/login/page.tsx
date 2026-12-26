import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FlashMessage } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { login } from "../actions";

// ダミーデータのアカウント（supabase/seed.sql と同じ。パスワードは全員 password123）
const DEMO_ACCOUNTS = [
  { email: "emily.carter@pacificcoast.edu.test", key: "demoRecruiter" },
  { email: "daniel.brooks@lakeshore.edu.test", key: "demoRecruiterOther" },
  { email: "maria.lopez@desertsun.edu.test", key: "demoRecruiterPending" },
  { email: "ren.sato@player.test", key: "demoPlayerAdult" },
  { email: "misaki.suzuki@player.test", key: "demoPlayerMinor" },
  { email: "yamato.ito@player.test", key: "demoPlayerBeforeContact" },
  { email: "yuma.yoshida@player.test", key: "demoPlayerCommitted" },
  { email: "yumi.suzuki@parent.test", key: "demoParent" },
  { email: "admin@tennis-sns.test", key: "demoAdmin" },
] as const;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const t = await getTranslations("auth");
  const next = typeof sp.next === "string" ? sp.next : "/home";
  const error = typeof sp.error === "string" ? sp.error : undefined;

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <form action={login} className="card space-y-4">
        <h1 className="text-xl font-bold">{t("loginTitle")}</h1>
        <FlashMessage error={error} />
        <input type="hidden" name="next" value={next} />
        <div>
          <label className="label" htmlFor="email">{t("email")}</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="password">{t("password")}</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
        </div>
        <SubmitButton className="btn-primary w-full">{t("loginButton")}</SubmitButton>
        <p className="text-center text-sm text-neutral-600">
          {t("noAccount")}{" "}
          <Link href="/signup" className="font-semibold text-court underline">{t("signupLink")}</Link>
        </p>
      </form>

      <div className="card space-y-3">
        <h2 className="font-bold">{t("demoAccounts")}</h2>
        <p className="text-sm text-neutral-600">{t("demoAccountsBody")}</p>
        <ul className="space-y-2 text-sm">
          {DEMO_ACCOUNTS.map((a) => (
            <li key={a.email} className="rounded-md bg-neutral-50 px-3 py-2">
              <div className="font-medium">{t(a.key)}</div>
              <code className="text-xs text-neutral-600">{a.email}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
