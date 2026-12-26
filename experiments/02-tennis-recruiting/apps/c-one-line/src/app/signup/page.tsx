import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-md card">
      <h1 className="mb-4 text-xl font-bold">{t.auth.signupTitle}</h1>
      <SignupForm t={t} />
      <p className="mt-4 text-sm text-stone-600">
        {t.auth.haveAccount} <Link href="/login" className="text-court underline">{t.nav.login}</Link>
      </p>
    </div>
  );
}
