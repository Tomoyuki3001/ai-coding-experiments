import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, FlashMessage, PageTitle, Pill, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { formatDate, formatDateTime } from "@/lib/labels";
import { clearCommitment, closeReport, setCommitment, setGuardianStatus, setPlayerStatus, setRecruiterStatus } from "./actions";

function Decide({ action, id }: { action: (fd: FormData) => Promise<void>; id: string }) {
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <SubmitButton name="status" value="approved" className="btn-primary !py-1">✓</SubmitButton>
      <SubmitButton name="status" value="rejected" className="btn-danger !py-1">✕</SubmitButton>
    </form>
  );
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const { supabase } = await requireViewer(["admin"]);
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const [
    { data: players },
    { data: guardians },
    { data: recruiters },
    { data: reports },
    { data: settings },
    { data: commitments },
    { data: approvedPlayers },
    { data: universities },
  ] = await Promise.all([
    supabase.from("players").select("id, name_ja, name_en, birth_date, grad_year, id_document_path, verification_status").eq("verification_status", "under_review"),
    supabase.from("guardian_links").select("id, player_id, guardian_id, guardian_email, status, id_document_path").eq("status", "under_review"),
    supabase.from("recruiters").select("id, official_email, title, verification_status, universities(name), profiles(display_name)").eq("verification_status", "under_review"),
    supabase.from("reports").select("id, reason, created_at, reporter_id, target_id").eq("status", "open").order("created_at"),
    supabase.from("app_settings").select("*").single(),
    supabase.from("player_commitments").select("player_id, signed_on, universities(name, name_ja), players(name_ja, name_en)").order("signed_on", { ascending: false }),
    supabase.from("players").select("id, name_ja, name_en, grad_year").eq("verification_status", "approved").order("name_en"),
    supabase.from("universities").select("id, name, name_ja").order("name"),
  ]);
  const univName = (u: { name: string; name_ja: string | null } | null) => (u ? (locale === "ja" && u.name_ja ? u.name_ja : u.name) : "");

  // 関係者の名前と、選手ごとの保護者の状態
  const ids = [
    ...new Set([
      ...(guardians ?? []).flatMap((g) => [g.player_id, g.guardian_id ?? ""]),
      ...(reports ?? []).flatMap((r) => [r.reporter_id, r.target_id]),
    ]),
  ].filter(Boolean);
  const [{ data: people }, { data: playerLinks }] = await Promise.all([
    ids.length ? supabase.from("profiles").select("id, display_name").in("id", ids) : Promise.resolve({ data: [] }),
    (players ?? []).length
      ? supabase.from("guardian_links").select("player_id, status").in("player_id", (players ?? []).map((p) => p.id))
      : Promise.resolve({ data: [] }),
  ]);
  const names = new Map((people ?? []).map((p) => [p.id, p.display_name]));
  const linkStatus = new Map((playerLinks ?? []).map((l) => [l.player_id, l.status]));

  // 身分証の閲覧用 URL（ストレージは非公開。管理者だけが一時 URL を発行できる）
  async function docUrl(path: string | null) {
    if (!path) return null;
    const { data } = await supabase.storage.from("id-documents").createSignedUrl(path, 60 * 5);
    return data?.signedUrl ?? null;
  }
  const playerDocs = await Promise.all((players ?? []).map((p) => docUrl(p.id_document_path)));
  const guardianDocs = await Promise.all((guardians ?? []).map((g) => docUrl(g.id_document_path)));

  const age = (birth: string) => {
    const b = new Date(birth);
    const n = new Date();
    return n.getFullYear() - b.getFullYear() - (n < new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0);
  };

  return (
    <div className="space-y-6">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />

      <section className="card space-y-3">
        <h2 className="font-bold">{t("players")}</h2>
        {players && players.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-neutral-500">
              <tr><th>{t("name")}</th><th>{t("age")}</th><th>{t("guardian")}</th><th>{t("document")}</th><th /></tr>
            </thead>
            <tbody>
              {players.map((p, i) => {
                const a = age(p.birth_date);
                return (
                  <tr key={p.id} className="border-t border-neutral-100">
                    <td className="py-2">
                      <Link href={`/users/${p.id}`} className="font-semibold hover:text-court">{p.name_ja}</Link>
                      <span className="ml-1 text-xs text-neutral-500">{p.name_en} · {p.grad_year}</span>
                    </td>
                    <td>{a}{a < 18 && <Pill tone="amber">{t("minor")}</Pill>}</td>
                    <td>{a < 18 ? <StatusBadge status={linkStatus.get(p.id) ?? "unsubmitted"} /> : "—"}</td>
                    <td>{playerDocs[i] ? <a href={playerDocs[i]!} target="_blank" rel="noopener noreferrer" className="text-court underline">{t("view")}</a> : <span className="text-xs text-neutral-500">{t("mockDocument")}</span>}</td>
                    <td><Decide action={setPlayerStatus} id={p.id} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Empty>{t("nothing")}</Empty>
        )}
        <p className="text-xs text-neutral-500">{t("minorRule")}</p>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("guardians")}</h2>
        {guardians && guardians.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-neutral-500">
              <tr><th>{t("guardian")}</th><th>{t("child")}</th><th>{t("document")}</th><th /></tr>
            </thead>
            <tbody>
              {guardians.map((g, i) => (
                <tr key={g.id} className="border-t border-neutral-100">
                  <td className="py-2">{names.get(g.guardian_id ?? "")}<span className="block text-xs text-neutral-500">{g.guardian_email}</span></td>
                  <td>{names.get(g.player_id)}</td>
                  <td>{guardianDocs[i] ? <a href={guardianDocs[i]!} target="_blank" rel="noopener noreferrer" className="text-court underline">{t("view")}</a> : <span className="text-xs text-neutral-500">{t("mockDocument")}</span>}</td>
                  <td><Decide action={setGuardianStatus} id={g.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>{t("nothing")}</Empty>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("recruiters")}</h2>
        {recruiters && recruiters.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-neutral-500">
              <tr><th>{t("name")}</th><th>{t("university")}</th><th>{t("officialEmail")}</th><th /></tr>
            </thead>
            <tbody>
              {recruiters.map((r) => (
                <tr key={r.id} className="border-t border-neutral-100">
                  <td className="py-2">{r.profiles?.display_name}<span className="block text-xs text-neutral-500">{r.title}</span></td>
                  <td>{r.universities?.name}</td>
                  <td className="text-xs">{r.official_email}</td>
                  <td><Decide action={setRecruiterStatus} id={r.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>{t("nothing")}</Empty>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("reports")}</h2>
        {reports && reports.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {reports.map((r) => (
              <li key={r.id} className="flex items-start gap-3 border-t border-neutral-100 pt-2">
                <div className="flex-1">
                  <p>
                    <Link href={`/users/${r.target_id}`} className="font-semibold hover:text-court">{names.get(r.target_id)}</Link>
                    <span className="ml-2 text-xs text-neutral-500">{t("reportedBy", { name: names.get(r.reporter_id) ?? "" })} · {formatDateTime(r.created_at, locale)}</span>
                  </p>
                  <p className="text-neutral-700">{r.reason}</p>
                </div>
                <form action={closeReport}>
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton className="btn-secondary !py-1">{t("close")}</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{t("nothing")}</Empty>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("commitments")}</h2>
        <p className="text-xs text-neutral-500">{t("commitmentsSub")}</p>
        <form action={setCommitment} className="flex flex-wrap items-end gap-2 text-sm">
          <label className="space-y-1">
            <span className="block text-xs text-neutral-500">{t("player")}</span>
            <select name="player_id" required className="input" defaultValue="">
              <option value="" disabled>{t("selectPlayer")}</option>
              {(approvedPlayers ?? []).map((p) => (
                <option key={p.id} value={p.id}>{p.name_ja} / {p.name_en} ({p.grad_year})</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-neutral-500">{t("university")}</span>
            <select name="university_id" required className="input" defaultValue="">
              <option value="" disabled>{t("selectUniversity")}</option>
              {(universities ?? []).map((u) => (
                <option key={u.id} value={u.id}>{univName(u)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-neutral-500">{t("signedOn")}</span>
            <input type="date" name="signed_on" required className="input" />
          </label>
          <SubmitButton className="btn-primary">{t("register")}</SubmitButton>
        </form>
        {commitments && commitments.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-neutral-500">
              <tr><th>{t("player")}</th><th>{t("university")}</th><th>{t("signedOn")}</th><th /></tr>
            </thead>
            <tbody>
              {commitments.map((c) => (
                <tr key={c.player_id} className="border-t border-neutral-100">
                  <td className="py-2">
                    <Link href={`/users/${c.player_id}`} className="font-semibold hover:text-court">{c.players?.name_ja}</Link>
                    <span className="ml-1 text-xs text-neutral-500">{c.players?.name_en}</span>
                  </td>
                  <td>{univName(c.universities)}</td>
                  <td>{formatDate(c.signed_on, locale)}</td>
                  <td>
                    <form action={clearCommitment}>
                      <input type="hidden" name="player_id" value={c.player_id} />
                      <SubmitButton className="btn-secondary !py-1">{t("cancelCommitment")}</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>{t("noCommitments")}</Empty>
        )}
      </section>

      {settings && (
        <section className="card space-y-1 text-sm">
          <h2 className="font-bold">{t("contactRule")}</h2>
          <p>{t("contactRuleBody", { years: settings.contact_years_before_grad, month: settings.contact_month, day: settings.contact_day })}</p>
          <p className="text-xs text-neutral-500">
            {t("contactRuleExample", { date: formatDate(`${2029 - settings.contact_years_before_grad}-${String(settings.contact_month).padStart(2, "0")}-${String(settings.contact_day).padStart(2, "0")}T00:00:00+09:00`, locale) })}
          </p>
        </section>
      )}
    </div>
  );
}
