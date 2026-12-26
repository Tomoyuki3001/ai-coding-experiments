import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { FlashMessage, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { PlayerFields } from "@/components/PlayerFields";
import { savePlayerProfile } from "@/app/onboarding/actions";

export default async function EditProfilePage({ searchParams }: PageProps<"/profile/edit">) {
  const sp = await searchParams;
  const { supabase, user } = await requireViewer(["player"]);
  const t = await getTranslations("profile");
  const { data: player } = await supabase.from("players").select("*").eq("id", user.id).maybeSingle();
  if (!player) redirect("/onboarding");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("editSub")}>{t("edit")}</PageTitle>
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />
      <form action={savePlayerProfile} className="card space-y-6">
        <input type="hidden" name="back" value="/profile/edit" />
        <PlayerFields p={player} />
        <SubmitButton>{t("save")}</SubmitButton>
      </form>
    </div>
  );
}
