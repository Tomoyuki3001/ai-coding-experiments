import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getViewer } from "@/lib/session";

export default async function LandingPage() {
  if (await getViewer()) redirect("/home");
  const t = await getTranslations("landing");

  const features = [
    { title: t("forRecruiters"), body: t("forRecruitersBody") },
    { title: t("forPlayers"), body: t("forPlayersBody") },
    { title: t("safety"), body: t("safetyBody") },
  ];

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-court px-8 py-14 text-white">
        <p className="mb-3 text-sm font-semibold tracking-wide text-ball">{t("eyebrow")}</p>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-4xl">{t("heroTitle")}</h1>
        <p className="mt-4 max-w-2xl text-white/85">{t("heroBody")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className="btn bg-ball text-court-dark hover:bg-white">
            {t("getStarted")}
          </Link>
          <Link href="/login" className="btn border border-white/50 text-white hover:bg-white/10">
            {t("login")}
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card">
            <h2 className="mb-2 font-bold text-court-dark">{f.title}</h2>
            <p className="text-sm text-neutral-700">{f.body}</p>
          </div>
        ))}
      </section>

      <p className="text-center text-xs text-neutral-500">{t("demoNote")}</p>
    </div>
  );
}
