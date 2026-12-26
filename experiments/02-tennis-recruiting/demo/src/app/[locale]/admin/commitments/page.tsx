import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { Alert, btn, btnSecondary, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";
import { clearCommitment, setCommitment } from "../actions";

export default async function AdminCommitmentsPage({ params, searchParams }: PageProps<"/[locale]/admin/commitments">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase } = await requireSession(locale, ["admin"]);
  const t = await getTranslations("admin");
  const format = await getFormatter();

  const [{ data: players }, { data: universities }] = await Promise.all([
    supabase
      .from("players")
      .select("profile_id, name_ja, name_en, grad_year, committed_university_id, committed_on")
      .eq("verification_status", "approved")
      .order("name_en"),
    supabase.from("universities").select("id, name, name_ja").order("name"),
  ]);
  const uniName = new Map((universities ?? []).map((u) => [u.id, locale === "ja" ? u.name_ja ?? u.name : u.name]));
  const committed = (players ?? []).filter((p) => p.committed_university_id);
  const notCommitted = (players ?? []).filter((p) => !p.committed_university_id);
  const today = new Date().toISOString().slice(0, 10);
  const playerName = (p: { name_ja: string; name_en: string }) => (locale === "ja" ? `${p.name_ja}（${p.name_en}）` : `${p.name_en} (${p.name_ja})`);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle sub={t("commitmentsSub")}>{t("commitmentsTitle")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}

      <Card>
        <h2 className="font-semibold">{t("commitmentNew")}</h2>
        <form action={setCommitment} className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="player_id">{t("commitmentPlayer")}</label>
            <select className={input} id="player_id" name="player_id" required defaultValue="">
              <option value="" disabled>-</option>
              {notCommitted.map((p) => (
                <option key={p.profile_id} value={p.profile_id}>{playerName(p)} ・ {p.grad_year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="university_id">{t("commitmentUniversity")}</label>
            <select className={input} id="university_id" name="university_id" required defaultValue="">
              <option value="" disabled>-</option>
              {(universities ?? []).map((u) => (
                <option key={u.id} value={u.id}>{uniName.get(u.id)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="signed_on">{t("commitmentSignedOn")}</label>
            <input className={input} id="signed_on" name="signed_on" type="date" max={today} defaultValue={today} required />
          </div>
          <div className="flex items-end">
            <button className={`${btn} w-full`}>{t("commitmentRegister")}</button>
          </div>
        </form>
        <p className="mt-3 text-xs text-gray-500">{t("commitmentNote")}</p>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">{t("commitmentList")}</h2>
        {committed.length === 0 ? <p className="text-sm text-gray-500">{t("none")}</p> : null}
        <ul className="divide-y divide-gray-100 text-sm">
          {committed.map((p) => (
            <li key={p.profile_id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <Link href={`/players/${p.profile_id}`} className="font-medium text-brand hover:underline">{playerName(p)}</Link>
                <p className="text-gray-600">
                  {uniName.get(p.committed_university_id!)} ・ {t("commitmentSignedOn")}{" "}
                  {p.committed_on ? format.dateTime(new Date(p.committed_on + "T00:00:00"), { dateStyle: "medium" }) : "-"}
                </p>
              </div>
              <form action={clearCommitment}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="player_id" value={p.profile_id} />
                <button className={btnSecondary}>{t("commitmentClear")}</button>
              </form>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
