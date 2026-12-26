import { getTranslations } from "next-intl/server";
import { createPost } from "@/app/[locale]/social-actions";
import { FormError } from "@/components/FormError";
import { PostCard, type PostView } from "@/components/PostCard";
import { Alert, btn, Card, input, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";

export default async function HomePage({ params, searchParams }: PageProps<"/[locale]/home">) {
  const { locale } = await params;
  const sp = await searchParams;
  const tab = sp.tab === "all" ? "all" : "following";
  const { supabase, userId, profile, player } = await requireSession(locale, ["player", "recruiter"]);
  const t = await getTranslations("home");

  const { data: follows } = await supabase.from("follows").select("followee_id").eq("follower_id", userId);
  const followees = (follows ?? []).map((f) => f.followee_id);

  let q = supabase
    .from("posts")
    .select("id, body, created_at, video_url, author_id, profiles(display_name, role)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (tab === "following") q = q.in("author_id", [...followees, userId]);
  const { data: rows } = await q;
  const posts: PostView[] = (rows ?? []).map((r) => ({
    id: r.id,
    body: r.body,
    created_at: r.created_at,
    video_url: r.video_url,
    author_id: r.author_id,
    author_name: r.profiles?.display_name ?? "?",
    author_role: r.profiles?.role ?? "player",
  }));

  const canPost = profile.role === "recruiter" || player?.verification_status === "approved";
  const { data: newPlayers } =
    profile.role === "recruiter"
      ? await supabase.from("player_directory").select("id, name_ja, name_en, utr, grad_year").order("verified_at", { ascending: false }).limit(5)
      : { data: null };
  const returnTo = `/home?tab=${tab}`;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
        <FormError code={sp.error} />
        {sp.reported ? <Alert tone="success">{t("reported")}</Alert> : null}

        {canPost ? (
          <Card>
            <form action={createPost} className="space-y-3">
              <input type="hidden" name="locale" value={locale} />
              <textarea className={input} name="body" rows={3} maxLength={2000} required placeholder={t("placeholder")} />
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className={input} name="video_url" type="url" placeholder={t("videoPlaceholder")} />
                <button className={btn}>{t("post")}</button>
              </div>
            </form>
          </Card>
        ) : (
          <Alert tone="warning">{t("cannotPost")}</Alert>
        )}

        <div className="flex gap-4 border-b border-gray-200 text-sm">
          {(["following", "all"] as const).map((k) => (
            <Link
              key={k}
              href={`/home?tab=${k}`}
              className={`-mb-px border-b-2 px-1 pb-2 ${tab === k ? "border-brand font-semibold text-brand" : "border-transparent text-gray-500"}`}
            >
              {t(`tab.${k}`)}
            </Link>
          ))}
        </div>
        {posts.length === 0 ? <p className="text-sm text-gray-500">{t("empty")}</p> : null}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} locale={locale} selfId={userId} returnTo={returnTo} />
        ))}
      </div>

      <aside className="space-y-4">
        {newPlayers ? (
          <Card>
            <h2 className="mb-2 font-semibold">{t("newPlayers")}</h2>
            <ul className="space-y-2 text-sm">
              {newPlayers.map((p) => (
                <li key={p.id}>
                  <Link href={`/players/${p.id}`} className="text-brand hover:underline">
                    {locale === "ja" ? p.name_ja : p.name_en}
                  </Link>{" "}
                  <span className="text-xs text-gray-500">UTR {p.utr ?? "-"} ・ {p.grad_year}</span>
                </li>
              ))}
            </ul>
            <Link href="/search" className="mt-3 inline-block text-sm text-brand underline">{t("toSearch")}</Link>
          </Card>
        ) : (
          <Card>
            <h2 className="mb-2 font-semibold">{t("discover")}</h2>
            <ul className="space-y-1 text-sm">
              <li><Link href="/universities" className="text-brand underline">{t("findUniversities")}</Link></li>
              <li><Link href="/events" className="text-brand underline">{t("findEvents")}</Link></li>
              <li><Link href="/me/profile" className="text-brand underline">{t("editProfile")}</Link></li>
            </ul>
          </Card>
        )}
      </aside>
    </div>
  );
}
