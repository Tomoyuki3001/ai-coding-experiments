import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { unblockUser } from "@/app/social-actions";
import { Empty, FlashMessage, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";

async function updateDisplayName(formData: FormData) {
  "use server";
  const { supabase, user } = await requireViewer();
  const name = String(formData.get("display_name") ?? "").trim().slice(0, 80);
  if (name) await supabase.from("profiles").update({ display_name: name }).eq("id", user.id);
  revalidatePath("/", "layout");
}

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("settings");
  const { data: blocks } = await supabase.from("blocks").select("blocked_id, profiles!blocks_blocked_id_fkey(display_name)").eq("blocker_id", user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle>{t("title")}</PageTitle>
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />

      <section className="card space-y-3">
        <h2 className="font-bold">{t("account")}</h2>
        <p className="text-sm text-neutral-600">{user.email}</p>
        {profile.role !== "player" && (
          <form action={updateDisplayName} className="flex gap-2">
            <input name="display_name" defaultValue={profile.display_name} className="input max-w-xs" />
            <SubmitButton className="btn-secondary">{t("save")}</SubmitButton>
          </form>
        )}
        {profile.role === "player" && (
          <Link href="/profile/edit" className="text-sm text-court underline">{t("editPlayerProfile")}</Link>
        )}
        <div className="flex gap-3 text-sm">
          <Link href={`/users/${user.id}`} className="text-court underline">{t("viewMyPage")}</Link>
          {(profile.role === "player" || profile.role === "recruiter") && (
            <Link href="/onboarding" className="text-court underline">{t("verification")}</Link>
          )}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("language")}</h2>
        <p className="text-sm text-neutral-600">{t("languageNote")}</p>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">{t("blocked")}</h2>
        {blocks && blocks.length > 0 ? (
          <ul className="space-y-2">
            {blocks.map((b) => (
              <li key={b.blocked_id} className="flex items-center justify-between text-sm">
                <span>{b.profiles?.display_name}</span>
                <form action={unblockUser}>
                  <input type="hidden" name="target_id" value={b.blocked_id} />
                  <SubmitButton className="btn-secondary !py-1">{t("unblock")}</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{t("noBlocked")}</Empty>
        )}
      </section>
    </div>
  );
}
