import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { deletePost } from "@/app/social-actions";
import { formatDateTime } from "@/lib/labels";
import { Empty } from "./ui";

export type PostWithAuthor = {
  id: string;
  author_id: string;
  body: string;
  video_url: string | null;
  created_at: string;
  profiles: { display_name: string; role: string } | null;
};

export async function PostList({ posts, viewerId, back }: { posts: PostWithAuthor[]; viewerId: string; back: string }) {
  const t = await getTranslations();
  const locale = await getLocale();
  if (posts.length === 0) return <Empty>{t("timeline.empty")}</Empty>;

  return (
    <ul className="space-y-3">
      {posts.map((p) => (
        <li key={p.id} className="card">
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link href={`/users/${p.author_id}`} className="font-semibold hover:text-court">
              {p.profiles?.display_name}
            </Link>
            {p.profiles && <span className="text-xs text-neutral-500">{t(`role.${p.profiles.role}`)}</span>}
            <span className="ml-auto text-xs text-neutral-500">{formatDateTime(p.created_at, locale)}</span>
          </div>
          <p className="whitespace-pre-wrap text-sm">{p.body}</p>
          {p.video_url && (
            <a href={p.video_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-court underline">
              ▶ {t("timeline.video")}
            </a>
          )}
          {p.author_id === viewerId && (
            <form action={deletePost} className="mt-2 text-right">
              <input type="hidden" name="post_id" value={p.id} />
              <input type="hidden" name="back" value={back} />
              <button className="text-xs text-neutral-500 hover:text-red-700">{t("common.delete")}</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
