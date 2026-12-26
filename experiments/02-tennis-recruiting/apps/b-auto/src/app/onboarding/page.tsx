import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { FlashMessage, Notice, PageTitle, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { PlayerFields } from "@/components/PlayerFields";
import { IdDocumentUpload } from "@/components/IdDocumentUpload";
import { formatDate } from "@/lib/labels";
import { inviteGuardian, savePlayerProfile, submitPlayerDocument, submitRecruiterVerification } from "./actions";

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className="card">
      <div className="mb-3 flex items-center gap-3">
        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-court text-white" : "bg-neutral-200 text-neutral-700"}`}>
          {done ? "✓" : n}
        </span>
        <h2 className="font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default async function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("onboarding");
  const locale = await getLocale();
  const flash = <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />;

  if (profile.role === "admin") redirect("/admin");
  if (profile.role === "parent") redirect("/guardian");

  // ---------------- リクルーター ----------------
  if (profile.role === "recruiter") {
    const [{ data: rec }, { data: universities }] = await Promise.all([
      supabase.from("recruiters").select("*, universities(name)").eq("id", user.id).single(),
      supabase.from("universities").select("id, name, email_domain").order("name"),
    ]);
    const status = rec?.verification_status ?? "unsubmitted";
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <PageTitle sub={t("recruiterSub")}>{t("recruiterTitle")}</PageTitle>
        {flash}
        <div className="card flex items-center justify-between">
          <span className="text-sm">{t("currentStatus")}</span>
          <StatusBadge status={status} />
        </div>
        {status === "approved" ? (
          <Notice tone="success">
            {t("recruiterApproved", { university: rec?.universities?.name ?? "" })}{" "}
            <Link href="/search" className="font-semibold underline">{t("goSearch")}</Link>
          </Notice>
        ) : status === "under_review" ? (
          <Notice tone="warn">{t("recruiterUnderReview")}</Notice>
        ) : (
          <form action={submitRecruiterVerification} className="card space-y-4">
            <div>
              <label className="label" htmlFor="university_id">{t("university")}</label>
              <select id="university_id" name="university_id" required className="input" defaultValue="">
                <option value="" disabled>—</option>
                {universities?.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} (@{u.email_domain})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="official_email">{t("officialEmail")}</label>
              <input id="official_email" name="official_email" type="email" required defaultValue={user.email ?? ""} className="input" />
              <p className="mt-1 text-xs text-neutral-500">{t("officialEmailNote")}</p>
            </div>
            <div>
              <label className="label" htmlFor="title">{t("jobTitle")}</label>
              <input id="title" name="title" placeholder="Head Coach" className="input" />
            </div>
            <SubmitButton>{t("submitForReview")}</SubmitButton>
          </form>
        )}
        <Notice>{t("recruiterRule")}</Notice>
      </div>
    );
  }

  // ---------------- 選手 ----------------
  const [{ data: player }, { data: link }] = await Promise.all([
    supabase.from("players").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("guardian_links").select("*").eq("player_id", user.id).maybeSingle(),
  ]);
  const [{ data: isMinor }, { data: openDate }] = player
    ? await Promise.all([
        supabase.rpc("is_minor", { pid: user.id }),
        supabase.rpc("contact_open_date", { pid: user.id }),
      ])
    : [{ data: false }, { data: null }];

  const status = player?.verification_status ?? "unsubmitted";
  const docDone = status === "under_review" || status === "approved";
  const guardianDone = !isMinor || link?.status === "approved";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("playerSub")}>{t("playerTitle")}</PageTitle>
      {flash}

      <Step n={1} title={t("stepProfile")} done={!!player}>
        {player ? (
          <p className="text-sm text-neutral-700">
            {t("profileDone")} <Link href="/profile/edit" className="font-semibold text-court underline">{t("editProfile")}</Link>
          </p>
        ) : (
          <form action={savePlayerProfile} className="space-y-6">
            <input type="hidden" name="back" value="/onboarding" />
            <PlayerFields />
            <SubmitButton>{t("saveProfile")}</SubmitButton>
          </form>
        )}
      </Step>

      {player && (
        <>
          <Step n={2} title={t("stepDocument")} done={docDone}>
            <div className="mb-3 flex items-center gap-2 text-sm">
              {t("currentStatus")} <StatusBadge status={status} />
            </div>
            {docDone ? (
              <p className="text-sm text-neutral-700">{t("documentSubmitted")}</p>
            ) : (
              <IdDocumentUpload userId={user.id} onUploaded={submitPlayerDocument} />
            )}
          </Step>

          {isMinor && (
            <Step n={3} title={t("stepGuardian")} done={guardianDone}>
              <p className="mb-3 text-sm text-neutral-700">{t("guardianWhy")}</p>
              {link && (
                <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                  <span>{link.guardian_email}</span>
                  <StatusBadge status={link.status} />
                  {!link.guardian_id && <span className="text-xs text-neutral-500">{t("guardianNotYetRegistered")}</span>}
                </div>
              )}
              {link?.status !== "approved" && (
                <form action={inviteGuardian} className="flex flex-wrap gap-2">
                  <input name="email" type="email" required placeholder={t("guardianEmail")} defaultValue={link?.guardian_email ?? ""} className="input max-w-xs" />
                  <SubmitButton className="btn-secondary">{link ? t("reinvite") : t("invite")}</SubmitButton>
                </form>
              )}
              <p className="mt-2 text-xs text-neutral-500">
                {t("mockEmailNote")} <Link href="/dev/mailbox" className="underline">{t("openMailbox")}</Link>
              </p>
            </Step>
          )}

          <Step n={isMinor ? 4 : 3} title={t("stepApproval")} done={status === "approved"}>
            {status === "approved" ? (
              <Notice tone="success">{t("approvedVisible")}</Notice>
            ) : (
              <p className="text-sm text-neutral-700">{t(guardianDone ? "waitingAdmin" : "waitingGuardian")}</p>
            )}
            {openDate && (
              <p className="mt-3 text-sm text-neutral-700">{t("contactOpenInfo", { date: formatDate(openDate, locale) })}</p>
            )}
          </Step>
        </>
      )}
    </div>
  );
}
