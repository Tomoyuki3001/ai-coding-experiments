import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { toggleUniversityFollow } from "@/app/social-actions";
import { Empty, FlashMessage, PageTitle, Pill, StatusBadge } from "@/components/ui";
import { PlayerCard } from "@/components/PlayerCard";

export default async function UniversityPage({ params, searchParams }: PageProps<"/universities/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("university");
  const locale = await getLocale();
  const back = `/universities/${id}`;

  const { data: u } = await supabase.from("universities").select("*").eq("id", id).maybeSingle();
  if (!u) notFound();

  const [{ data: recruiters }, { data: myFollow }, { count: followerCount }, { data: me }] = await Promise.all([
    supabase.from("recruiters").select("id, title, verification_status, profiles(display_name)").eq("university_id", id),
    profile.role === "player"
      ? supabase.from("university_follows").select("player_id").eq("player_id", user.id).eq("university_id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("university_follows").select("player_id", { count: "exact", head: true }).eq("university_id", id),
    profile.role === "recruiter"
      ? supabase.from("recruiters").select("university_id, verification_status").eq("id", user.id).single()
      : Promise.resolve({ data: null }),
  ]);

  // 自校の認証済みリクルーターには、この大学をフォローしている選手を見せる
  const isOwnStaff = me?.university_id === id && me?.verification_status === "approved";
  let interested: Awaited<ReturnType<typeof loadInterested>> = [];
  async function loadInterested() {
    const { data: f } = await supabase.from("university_follows").select("player_id").eq("university_id", id);
    const ids = (f ?? []).map((x) => x.player_id);
    if (!ids.length) return [];
    const { data } = await supabase.from("player_directory").select("*").in("id", ids);
    return data ?? [];
  }
  if (isOwnStaff) interested = await loadInterested();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />
        <PageTitle sub={[u.city, u.state].filter(Boolean).join(", ")}>
          {locale === "ja" && u.name_ja ? u.name_ja : u.name}
        </PageTitle>
        <div className="card space-y-2">
          <div className="flex gap-2">
            <Pill tone="court">{u.division}</Pill>
            {locale === "ja" && <span className="text-sm text-neutral-500">{u.name}</span>}
          </div>
          <p className="text-sm">{locale === "ja" ? u.description_ja : u.description_en}</p>
        </div>

        {isOwnStaff && (
          <section className="space-y-3">
            <h2 className="font-bold">{t("interestedPlayers")}</h2>
            {interested.length > 0 ? (
              interested.map((p) => <PlayerCard key={p.id} p={p} back={back} />)
            ) : (
              <Empty>{t("noInterested")}</Empty>
            )}
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card space-y-3">
          <p className="text-sm text-neutral-600">{t("followers", { count: followerCount ?? 0 })}</p>
          {profile.role === "player" && (
            <form action={toggleUniversityFollow}>
              <input type="hidden" name="university_id" value={id} />
              <input type="hidden" name="following" value={myFollow ? "1" : "0"} />
              <input type="hidden" name="back" value={back} />
              <button className={myFollow ? "btn-secondary w-full" : "btn-primary w-full"}>
                {myFollow ? t("unfollow") : t("follow")}
              </button>
              <p className="mt-2 text-xs text-neutral-500">{t("followNote")}</p>
            </form>
          )}
        </div>
        <div className="card">
          <h2 className="mb-2 font-bold">{t("staff")}</h2>
          {recruiters && recruiters.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {recruiters.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2">
                  <span>
                    <Link href={`/users/${r.id}`} className="font-semibold hover:text-court">{r.profiles?.display_name}</Link>
                    <span className="block text-xs text-neutral-500">{r.title}</span>
                  </span>
                  <StatusBadge status={r.verification_status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">{t("noStaff")}</p>
          )}
        </div>
      </aside>
    </div>
  );
}
