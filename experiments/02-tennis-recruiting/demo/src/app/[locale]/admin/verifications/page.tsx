import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { StatusBadge } from "@/components/StatusBadge";
import { Alert, Badge, btn, btnDanger, Card, PageTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";
import { reviewPlayer, reviewRecruiter } from "../actions";
import { paren } from "@/lib/format";

export default async function AdminVerificationsPage({ params, searchParams }: PageProps<"/[locale]/admin/verifications">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase } = await requireSession(locale, ["admin"]);
  const t = await getTranslations("admin");
  const format = await getFormatter();

  const [{ data: players }, { data: waiting }, { data: recruiters }] = await Promise.all([
    supabase.from("players").select("*").eq("verification_status", "under_review").order("updated_at"),
    supabase.from("players").select("profile_id, name_ja, name_en, verification_status").in("verification_status", ["draft", "pending_guardian"]),
    supabase
      .from("recruiters")
      .select("*, universities(name, email_domains), profiles!recruiters_profile_id_fkey(display_name)")
      .eq("verification_status", "under_review"),
  ]);
  const ids = (players ?? []).map((p) => p.profile_id);
  const { data: links } = await supabase
    .from("guardian_links")
    .select("player_id, guardian_id, profiles!guardian_links_guardian_id_fkey(display_name)")
    .in("player_id", ids);
  const ownerIds = [...ids, ...(links ?? []).map((l) => l.guardian_id)];
  const { data: docs } = await supabase
    .from("identity_documents")
    .select("*")
    .in("owner_id", ownerIds)
    .in("status", ["under_review", "approved"]);

  // 書類の署名付き URL（seed のダミー書類は実ファイルがないので null になる）
  const urls = Object.fromEntries(
    await Promise.all(
      (docs ?? []).map(async (d) => {
        const { data } = await supabase.storage.from("identity-documents").createSignedUrl(d.storage_path, 300);
        return [d.id, data?.signedUrl ?? null] as const;
      }),
    ),
  );
  const minors = Object.fromEntries(
    await Promise.all(ids.map(async (id) => [id, (await supabase.rpc("is_minor", { pid: id })).data] as const)),
  );

  function DocLinks({ ownerId }: { ownerId: string }) {
    const mine = (docs ?? []).filter((d) => d.owner_id === ownerId);
    if (mine.length === 0) return <span className="text-gray-400">{t("noDoc")}</span>;
    return (
      <>
        {mine.map((d) =>
          urls[d.id] ? (
            <a key={d.id} href={urls[d.id]!} target="_blank" rel="noreferrer" className="mr-2 text-brand underline">
              {t("openDoc")}
            </a>
          ) : (
            <span key={d.id} className="mr-2 text-gray-500">{t("seedDoc")}</span>
          ),
        )}
      </>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle sub={t("verificationsSub")}>{t("verificationsTitle")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}

      <Card>
        <h2 className="mb-3 font-semibold">{t("playersUnderReview")}{paren(locale, String(players?.length ?? 0))}</h2>
        {(players ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("none")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(players ?? []).map((p) => {
            const guardians = (links ?? []).filter((l) => l.player_id === p.profile_id);
            return (
              <li key={p.profile_id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="space-y-1 text-sm">
                  <p className="text-base font-semibold">
                    {p.name_ja} / {p.name_en} {minors[p.profile_id] ? <Badge color="amber">{t("minor")}</Badge> : null}
                  </p>
                  <p className="text-gray-600">
                    {t("birthDate")}: {p.birth_date} ・ {t("gradYear")}: {p.grad_year}
                  </p>
                  <p>
                    {t("playerDoc")}: <DocLinks ownerId={p.profile_id} />
                  </p>
                  {guardians.map((g) => (
                    <p key={g.guardian_id}>
                      {t("guardianDoc")}{paren(locale, (g.profiles as { display_name: string } | null)?.display_name ?? "")}: <DocLinks ownerId={g.guardian_id} />
                    </p>
                  ))}
                </div>
                <div className="flex gap-2">
                  {(["approve", "reject"] as const).map((d) => (
                    <form key={d} action={reviewPlayer}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={p.profile_id} />
                      <input type="hidden" name="decision" value={d} />
                      <button className={d === "approve" ? btn : btnDanger}>{t(d)}</button>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">{t("recruitersUnderReview")}{paren(locale, String(recruiters?.length ?? 0))}</h2>
        {(recruiters ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("none")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(recruiters ?? []).map((r) => {
            const uni = r.universities as { name: string; email_domains: string[] } | null;
            const domainOk = uni?.email_domains.includes(r.official_email.split("@")[1] ?? "");
            return (
              <li key={r.profile_id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="space-y-1 text-sm">
                  <p className="text-base font-semibold">
                    {(r.profiles as { display_name: string } | null)?.display_name}
                    {paren(locale, r.title)}
                  </p>
                  <p>{uni?.name}</p>
                  <p>
                    {r.official_email} {domainOk ? <Badge color="green">{t("domainOk")}</Badge> : <Badge color="red">{t("domainNg")}</Badge>}
                  </p>
                </div>
                <div className="flex gap-2">
                  {(["approve", "reject"] as const).map((d) => (
                    <form key={d} action={reviewRecruiter}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={r.profile_id} />
                      <input type="hidden" name="decision" value={d} />
                      <button className={d === "approve" ? btn : btnDanger}>{t(d)}</button>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">{t("waiting")}{paren(locale, String(waiting?.length ?? 0))}</h2>
        <ul className="space-y-1 text-sm">
          {(waiting ?? []).map((w) => (
            <li key={w.profile_id}>
              {w.name_ja} / {w.name_en} <StatusBadge status={w.verification_status} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-gray-500">{t("waitingNote", { now: format.dateTime(new Date(), { dateStyle: "medium" }) })}</p>
      </Card>
    </div>
  );
}
