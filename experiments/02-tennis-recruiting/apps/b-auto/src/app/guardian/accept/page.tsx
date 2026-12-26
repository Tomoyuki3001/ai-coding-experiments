import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getViewer } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { FlashMessage, Notice, PageTitle, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { IdDocumentUpload } from "@/components/IdDocumentUpload";
import { signup } from "@/app/(auth)/actions";
import { acceptGuardianInvite } from "../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AcceptInvitePage({ searchParams }: PageProps<"/guardian/accept">) {
  const sp = await searchParams;
  const t = await getTranslations("guardian");
  const token = typeof sp.token === "string" && UUID.test(sp.token) ? sp.token : null;
  if (!token) return <Notice tone="error">{t("invalidInvite")}</Notice>;

  const supabase = await createClient();
  const { data } = await supabase.rpc("get_guardian_invite", { token });
  const invite = data?.[0];
  if (!invite) return <Notice tone="error">{t("invalidInvite")}</Notice>;

  const viewer = await getViewer();
  const here = `/guardian/accept?token=${token}`;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <PageTitle sub={t("acceptSub")}>{t("acceptTitle", { name: invite.player_name })}</PageTitle>
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />
      <Notice>{t("acceptWhy")}</Notice>

      {!viewer ? (
        <form action={signup} className="card space-y-4">
          <h2 className="font-bold">{t("createAccount")}</h2>
          <input type="hidden" name="role" value="parent" />
          <input type="hidden" name="next" value={here} />
          <div>
            <label className="label" htmlFor="display_name">{t("yourName")}</label>
            <input id="display_name" name="display_name" required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="email">{t("email")}</label>
            <input id="email" name="email" type="email" required defaultValue={invite.guardian_email} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="password">{t("password")}</label>
            <input id="password" name="password" type="password" required minLength={8} className="input" />
          </div>
          <SubmitButton className="btn-primary w-full">{t("createAccount")}</SubmitButton>
          <p className="text-center text-sm">
            <Link href={`/login?next=${encodeURIComponent(here)}`} className="text-court underline">{t("alreadyHaveAccount")}</Link>
          </p>
        </form>
      ) : viewer.profile.role !== "parent" ? (
        <Notice tone="warn">{t("needParentAccount")}</Notice>
      ) : invite.accepted && invite.status !== "unsubmitted" && invite.status !== "rejected" ? (
        <div className="card flex items-center justify-between">
          <span className="text-sm">{t("currentStatus")}</span>
          <StatusBadge status={invite.status} />
        </div>
      ) : (
        <div className="card space-y-3">
          <h2 className="font-bold">{t("uploadId")}</h2>
          <IdDocumentUpload userId={viewer.user.id} onUploaded={acceptGuardianInvite.bind(null, token)} />
        </div>
      )}
      {viewer?.profile.role === "parent" && (
        <Link href="/guardian" className="text-sm text-court underline">{t("goDashboard")}</Link>
      )}
    </div>
  );
}
