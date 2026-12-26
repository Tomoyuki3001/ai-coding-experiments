import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { createPost } from "@/app/social-actions";
import { FlashMessage, Notice, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { PostList } from "@/components/PostList";

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireViewer();
  const t = await getTranslations("timeline");
  const tab = sp.tab === "all" ? "all" : "following";

  // 手続きが済んでいない人への案内
  let banner: React.ReactNode = null;
  if (profile.role === "player") {
    const { data: me } = await supabase.from("players").select("verification_status").eq("id", user.id).maybeSingle();
    if (me?.verification_status !== "approved") {
      banner = (
        <Notice tone="warn">
          {t("playerNotApproved")} <Link href="/onboarding" className="font-semibold underline">{t("goOnboarding")}</Link>
        </Notice>
      );
    }
  } else if (profile.role === "recruiter") {
    const { data: me } = await supabase.from("recruiters").select("verification_status").eq("id", user.id).single();
    if (me?.verification_status !== "approved") {
      banner = (
        <Notice tone="warn">
          {t("recruiterNotApproved")} <Link href="/onboarding" className="font-semibold underline">{t("goOnboarding")}</Link>
        </Notice>
      );
    }
  }

  let query = supabase
    .from("posts")
    .select("id, author_id, body, video_url, created_at, profiles(display_name, role)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (tab === "following") {
    const { data: follows } = await supabase.from("follows").select("followee_id").eq("follower_id", user.id);
    query = query.in("author_id", [user.id, ...(follows ?? []).map((f) => f.followee_id)]);
  }
  const { data: posts } = await query;

  const canPost = profile.role === "player" || profile.role === "recruiter";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle>{t("title")}</PageTitle>
      {banner}
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />

      {canPost && (
        <form action={createPost} className="card space-y-3">
          <textarea name="body" required maxLength={2000} rows={3} placeholder={t("placeholder")} className="input" />
          <div className="flex flex-wrap items-center gap-2">
            <input name="video_url" type="url" placeholder={t("videoUrl")} className="input max-w-sm flex-1" />
            <SubmitButton className="btn-primary ml-auto">{t("post")}</SubmitButton>
          </div>
        </form>
      )}

      <div className="flex gap-1 border-b border-neutral-200 text-sm">
        {(["following", "all"] as const).map((k) => (
          <Link
            key={k}
            href={k === "all" ? "/home?tab=all" : "/home"}
            className={`-mb-px border-b-2 px-4 py-2 ${tab === k ? "border-court font-semibold text-court" : "border-transparent text-neutral-600"}`}
          >
            {t(`tab_${k}`)}
          </Link>
        ))}
      </div>

      <PostList posts={posts ?? []} viewerId={user.id} back={tab === "all" ? "/home?tab=all" : "/home"} />
    </div>
  );
}
