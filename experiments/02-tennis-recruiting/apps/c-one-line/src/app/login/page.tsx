import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-sm card">
      <h1 className="mb-4 text-xl font-bold">{t.auth.loginTitle}</h1>
      <LoginForm t={t} />
      <p className="mt-4 text-sm text-stone-600">
        {t.auth.noAccount} <Link href="/signup" className="text-court underline">{t.nav.signup}</Link>
      </p>
    </div>
  );
}
