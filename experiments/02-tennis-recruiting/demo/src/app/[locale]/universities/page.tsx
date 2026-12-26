import { getTranslations } from "next-intl/server";
import { Badge, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";

export default async function UniversitiesPage({ params, searchParams }: PageProps<"/[locale]/universities">) {
  const { locale } = await params;
  const sp = await searchParams;
  const division = typeof sp.division === "string" ? sp.division : "";
  const { supabase, userId, profile } = await requireSession(locale);
  const t = await getTranslations("universities");

  let q = supabase.from("universities").select("id, name, name_ja, division, conference, state, city, roster_needs").order("name");
  if (division) q = q.eq("division", division);
  const [{ data: unis }, { data: myFollows }, { data: allFollows }] = await Promise.all([
    q,
    profile.role === "player" ? supabase.from("university_follows").select("university_id").eq("player_id", userId) : Promise.resolve({ data: [] }),
    supabase.from("university_follows").select("university_id"),
  ]);
  const followed = new Set((myFollows ?? []).map((f) => f.university_id));
  const counts = new Map<string, number>();
  (allFollows ?? []).forEach((f) => counts.set(f.university_id, (counts.get(f.university_id) ?? 0) + 1));

  return (
    <div className="space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <form className="flex items-end gap-3">
        <div>
          <label className={label} htmlFor="division">{t("division")}</label>
          <select className={input} id="division" name="division" defaultValue={division}>
            <option value="">{t("all")}</option>
            {["NCAA D1", "NCAA D2", "NCAA D3", "NAIA"].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <button className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm">{t("filter")}</button>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {(unis ?? []).map((u) => (
          <Link key={u.id} href={`/universities/${u.id}`}>
            <Card className="h-full hover:border-brand">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{locale === "ja" && u.name_ja ? u.name_ja : u.name}</p>
                  <p className="text-xs text-gray-500">{locale === "ja" ? u.name : u.name_ja}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge color="blue">{u.division}</Badge>
                  {followed.has(u.id) ? <Badge color="green">{t("followingBadge")}</Badge> : null}
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                {u.city}, {u.state} ・ {u.conference}
              </p>
              {u.roster_needs ? <p className="mt-2 text-sm">🎯 {u.roster_needs}</p> : null}
              <p className="mt-2 text-xs text-gray-500">{t("followers", { n: counts.get(u.id) ?? 0 })}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
