import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { deletePost } from "@/lib/actions/social";
import { timeAgo } from "@/components/cards";
import { PostForm } from "./post-form";

export default async function FeedPage() {
  const { supabase, profile: me } = await requireViewer();
  const { t, locale } = await getDict();
  const { data: posts } = await supabase
    .from("posts")
    .select("id, body, video_url, created_at, author:profiles(id, display_name, role)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-bold">{t.feed.title}</h1>
      <PostForm t={t} />
      {(posts ?? []).length === 0 && <p className="text-stone-500">{t.common.none}</p>}
      {(posts ?? []).map((post) => (
        <article key={post.id} className="card space-y-2">
          <header className="flex items-center gap-2 text-sm">
            {post.author && (
              <Link href={`/u/${post.author.id}`} className="font-semibold hover:text-court">
                {post.author.display_name}
              </Link>
            )}
            {post.author && <span className="badge bg-stone-100 text-stone-600">{t.role[post.author.role]}</span>}
            <time className="ml-auto text-xs text-stone-400">{timeAgo(post.created_at, locale)}</time>
          </header>
          <p className="whitespace-pre-wrap">{post.body}</p>
          {post.video_url && (
            <a href={post.video_url} target="_blank" rel="noopener noreferrer nofollow" className="block break-all text-sm text-court underline">
              ▶ {post.video_url}
            </a>
          )}
          {post.author?.id === me.id && (
            <form action={deletePost} className="text-right">
              <input type="hidden" name="id" value={post.id} />
              <button className="text-xs text-stone-400 hover:text-red-600">{t.common.delete}</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
