import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { PageTitle, Pill } from "@/components/ui";

export default async function UniversitiesPage() {
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("university");
  const locale = await getLocale();

  const [{ data: universities }, { data: follows }] = await Promise.all([
    supabase.from("universities").select("*").order("name"),
    profile.role === "player"
      ? supabase.from("university_follows").select("university_id").eq("player_id", user.id)
      : Promise.resolve({ data: [] as { university_id: string }[] }),
  ]);
  const followed = new Set((follows ?? []).map((f) => f.university_id));

  return (
    <div className="space-y-4">
      <PageTitle sub={t("listSub")}>{t("listTitle")}</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {universities?.map((u) => (
          <Link key={u.id} href={`/universities/${u.id}`} className="card block hover:border-court">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold">{locale === "ja" && u.name_ja ? u.name_ja : u.name}</h2>
              <Pill tone="court">{u.division}</Pill>
              {followed.has(u.id) && <Pill tone="amber">★ {t("following")}</Pill>}
            </div>
            <p className="mt-1 text-xs text-neutral-500">{[u.city, u.state].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-sm text-neutral-700">{locale === "ja" ? u.description_ja : u.description_en}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
