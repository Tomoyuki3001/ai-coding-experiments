import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { RecruiterCard } from "@/components/cards";

export default async function RecruitersPage() {
  const { supabase } = await requireViewer();
  const { t } = await getDict();
  const { data: recruiters } = await supabase
    .from("recruiter_profiles")
    .select("*, profile:profiles!inner(display_name, display_name_en)")
    .order("verified", { ascending: false })
    .limit(100);
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{t.nav.recruiters}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {(recruiters ?? []).map((r) => (
          <RecruiterCard key={r.id} recruiter={r} profile={r.profile} t={t} />
        ))}
      </div>
    </div>
  );
}
