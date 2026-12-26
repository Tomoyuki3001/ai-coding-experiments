import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FlashMessage } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { signup } from "../actions";

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const sp = await searchParams;
  const t = await getTranslations("auth");
  const error = typeof sp.error === "string" ? sp.error : undefined;

  return (
    <form action={signup} className="card mx-auto max-w-lg space-y-5">
      <h1 className="text-xl font-bold">{t("signupTitle")}</h1>
      <FlashMessage error={error} />

      <fieldset>
        <legend className="label">{t("roleQuestion")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["player", "recruiter"] as const).map((r, i) => (
            <label key={r} className="flex cursor-pointer items-start gap-2 rounded-lg border border-neutral-300 p-3 has-[:checked]:border-court has-[:checked]:bg-court-light">
              <input type="radio" name="role" value={r} defaultChecked={i === 0} className="mt-1" />
              <span>
                <span className="block font-semibold">{t(`role_${r}`)}</span>
                <span className="text-xs text-neutral-600">{t(`role_${r}_desc`)}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-neutral-500">{t("guardianNote")}</p>
      </fieldset>

      <div>
        <label className="label" htmlFor="display_name">{t("displayName")}</label>
        <input id="display_name" name="display_name" required maxLength={80} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="email">{t("email")}</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        <p className="mt-1 text-xs text-neutral-500">{t("recruiterEmailNote")}</p>
      </div>
      <div>
        <label className="label" htmlFor="password">{t("password")}</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
        <p className="mt-1 text-xs text-neutral-500">{t("passwordRule")}</p>
      </div>
      <SubmitButton className="btn-primary w-full">{t("signupButton")}</SubmitButton>
      <p className="text-center text-sm text-neutral-600">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-court underline">{t("loginLink")}</Link>
      </p>
    </form>
  );
}
