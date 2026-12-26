import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { IdUploadForm } from "@/components/IdUploadForm";
import { StatusBadge } from "@/components/StatusBadge";
import { Alert, Badge, btn, Card, input, label, PageTitle } from "@/components/ui";
import { redirect } from "@/i18n/navigation";
import { paren } from "@/lib/format";
import { requireSession, type VerificationStatus } from "@/lib/session";
import { inviteGuardian } from "./actions";

type Step = { key: string; state: "done" | "current" | "todo" | "skip" };

function playerSteps(status: VerificationStatus, hasDoc: boolean, minor: boolean, guardianLinked: boolean): Step[] {
  const approved = status === "approved";
  return [
    { key: "stepAccount", state: "done" },
    { key: "stepId", state: hasDoc || approved ? "done" : "current" },
    {
      key: "stepGuardian",
      state: !minor ? "skip" : approved || status === "under_review" ? "done" : hasDoc ? "current" : guardianLinked ? "done" : "todo",
    },
    { key: "stepReview", state: approved ? "done" : status === "under_review" ? "current" : "todo" },
    { key: "stepApproved", state: approved ? "done" : "todo" },
  ];
}

const dot: Record<Step["state"], string> = {
  done: "bg-brand text-white",
  current: "bg-amber-400 text-white",
  todo: "bg-gray-200 text-gray-500",
  skip: "bg-gray-100 text-gray-400 line-through",
};

export default async function OnboardingPage({ params, searchParams }: PageProps<"/[locale]/onboarding">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const session = await requireSession(locale);
  const t = await getTranslations("onboarding");
  const format = await getFormatter();
  const { supabase, profile, player, recruiter, userId } = session;

  if (profile.role === "guardian") redirect({ href: "/guardian", locale });
  if (profile.role === "admin") redirect({ href: "/admin/verifications", locale });

  // ---------- リクルーター ----------
  if (recruiter) {
    const verified = recruiter.verification_status === "approved";
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <PageTitle sub={t("recruiterSub")}>{t("title")}</PageTitle>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{t("affiliation")}</p>
              <p className="font-semibold">
                {recruiter.universities?.name}
                {paren(locale, recruiter.title)}
              </p>
              <p className="text-sm text-gray-600">{recruiter.official_email}</p>
            </div>
            <StatusBadge status={recruiter.verification_status} />
          </div>
        </Card>
        <Alert tone={verified ? "success" : "warning"}>{verified ? t("recruiterVerified") : t("recruiterPending")}</Alert>
        <Card>
          <h2 className="font-semibold">{t("contactRuleTitle")}</h2>
          <p className="mt-2 text-sm text-gray-600">{t("contactRuleBody")}</p>
        </Card>
      </div>
    );
  }

  // ---------- 選手 ----------
  if (!player) return null;
  const [{ data: minor }, { data: openDate }, { data: docs }, { data: invitations }, { data: links }] = await Promise.all([
    supabase.rpc("is_minor", { pid: userId }),
    supabase.rpc("contact_open_date", { pid: userId }),
    supabase.from("identity_documents").select("*").eq("owner_id", userId).order("uploaded_at", { ascending: false }),
    supabase.from("guardian_invitations").select("*").eq("player_id", userId).order("created_at", { ascending: false }),
    supabase.from("guardian_links").select("guardian_id, linked_at, profiles!guardian_links_guardian_id_fkey(display_name)").eq("player_id", userId),
  ]);
  const status = player.verification_status;
  const hasDoc = (docs ?? []).some((d) => d.status === "under_review" || d.status === "approved");
  const guardianLinked = (links ?? []).length > 0;
  const steps = playerSteps(status, hasDoc, !!minor, guardianLinked);
  const openDateText = openDate ? format.dateTime(new Date(openDate + "T00:00:00"), { dateStyle: "long" }) : "";
  const isOpen = openDate ? new Date(openDate) <= new Date() : false;
  const canUpload = status === "draft" || status === "rejected" || status === "pending_guardian";
  const pendingInvite = (invitations ?? []).find((i) => i.status === "sent");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle sub={t("playerSub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t(`done.${done === "invited" ? "invited" : "uploaded"}`)}</Alert> : null}

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">{t("progress")}</h2>
          <StatusBadge status={status} />
        </div>
        <ol className="grid gap-3 sm:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.key} className="flex items-center gap-2 text-sm sm:flex-col sm:text-center">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${dot[s.state]}`}>
                {s.state === "done" ? "✓" : i + 1}
              </span>
              <span className={s.state === "skip" ? "text-gray-400" : ""}>
                {t(s.key)}
                {s.state === "skip" ? paren(locale, t("notNeeded")) : ""}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-gray-700">{t(`explain.${status}`)}</p>
      </Card>

      <Alert tone={isOpen ? "success" : "info"}>
        {isOpen ? t("contactOpenAlready", { date: openDateText }) : t("contactOpenFuture", { date: openDateText })}
      </Alert>

      {canUpload ? (
        <Card>
          <h2 className="font-semibold">{t("idTitle")}</h2>
          <p className="mb-3 mt-1 text-sm text-gray-600">{t("idBody")}</p>
          <IdUploadForm locale={locale} returnTo="/onboarding" />
        </Card>
      ) : null}

      {minor ? (
        <Card>
          <h2 className="font-semibold">{t("guardianTitle")}</h2>
          <p className="mt-1 text-sm text-gray-600">{t("guardianBody")}</p>
          {guardianLinked ? (
            <ul className="mt-3 space-y-1 text-sm">
              {(links ?? []).map((l) => (
                <li key={l.guardian_id}>
                  <Badge color="green">{t("guardianLinked")}</Badge>{" "}
                  {(l.profiles as { display_name: string } | null)?.display_name}
                </li>
              ))}
            </ul>
          ) : (
            <>
              {pendingInvite ? (
                <p className="mt-3 text-sm">
                  <Badge color="amber">{t("invitationSent")}</Badge> {pendingInvite.guardian_email}
                </p>
              ) : null}
              <form action={inviteGuardian} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <input type="hidden" name="locale" value={locale} />
                <div className="flex-1">
                  <label className={label} htmlFor="guardian_email">{t("guardianEmail")}</label>
                  <input className={input} id="guardian_email" name="guardian_email" type="email" required />
                </div>
                <button className={btn}>{pendingInvite ? t("resendInvite") : t("sendInvite")}</button>
              </form>
              <p className="mt-2 text-xs text-gray-500">{t("mockMailNote")}</p>
            </>
          )}
          <p className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">{t("guardianVisibility")}</p>
        </Card>
      ) : null}
    </div>
  );
}
