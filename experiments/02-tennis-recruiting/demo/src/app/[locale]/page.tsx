import { getTranslations } from "next-intl/server";
import { btn, btnSecondary, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { getSession, homePathFor } from "@/lib/session";

export default async function TopPage() {
  const t = await getTranslations("top");
  const { profile } = await getSession();

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-brand to-emerald-700 px-8 py-14 text-white">
        <p className="text-sm uppercase tracking-widest text-emerald-100">Japan × U.S. College Tennis</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{t("headline")}</h1>
        <p className="mt-4 max-w-2xl text-emerald-50">{t("lead")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {profile ? (
            <Link href={homePathFor(profile.role)} className="rounded-md bg-white px-5 py-2.5 font-medium text-brand">
              {t("goHome")}
            </Link>
          ) : (
            <>
              <Link href="/signup/player" className="rounded-md bg-white px-5 py-2.5 font-medium text-brand">
                {t("asPlayer")}
              </Link>
              <Link href="/signup/recruiter" className="rounded-md border border-white px-5 py-2.5 font-medium">
                {t("asRecruiter")}
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {(["recruiters", "players", "safety"] as const).map((k) => (
          <Card key={k}>
            <h2 className="font-semibold">{t(`features.${k}.title`)}</h2>
            <p className="mt-2 text-sm text-gray-600">{t(`features.${k}.body`)}</p>
          </Card>
        ))}
      </section>

      {!profile ? (
        <Card>
          <h2 className="font-semibold">{t("demoTitle")}</h2>
          <p className="mt-1 text-sm text-gray-600">{t("demoBody")}</p>
          <div className="mt-4 flex gap-3">
            <Link href="/login" className={btn}>
              {t("demoLogin")}
            </Link>
            <Link href="/dev/mailbox" className={btnSecondary}>
              {t("mailbox")}
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
