import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { ProfileForm } from "./profile-form";

export default async function EditProfilePage() {
  const { supabase, profile } = await requireViewer();
  const { t } = await getDict();
  const table = profile.role === "player" ? "player_profiles" : "recruiter_profiles";
  const { data: detail } = await supabase.from(table).select("*").eq("id", profile.id).single();
  return (
    <div className="mx-auto max-w-2xl card">
      <h1 className="mb-6 text-xl font-bold">{t.profile.editTitle}</h1>
      <ProfileForm t={t} profile={profile} detail={(detail ?? {}) as Record<string, unknown>} />
    </div>
  );
}
