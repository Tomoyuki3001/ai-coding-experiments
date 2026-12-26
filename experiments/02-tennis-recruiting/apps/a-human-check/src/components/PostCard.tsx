import { getFormatter, getTranslations } from "next-intl/server";
import { deletePost } from "@/app/[locale]/social-actions";
import { Link } from "@/i18n/navigation";
import { ReportMenu } from "./ReportMenu";
import { Badge, Card } from "./ui";

export type PostView = {
  id: string;
  body: string;
  created_at: string;
  video_url: string | null;
  author_id: string;
  author_name: string;
  author_role: string;
};

export async function PostCard({ post, locale, selfId, returnTo }: { post: PostView; locale: string; selfId: string; returnTo: string }) {
  const t = await getTranslations("social");
  const tn = await getTranslations("nav.role");
  const format = await getFormatter();
  const mine = post.author_id === selfId;
  const nameNode =
    post.author_role === "player" ? (
      <Link href={`/players/${post.author_id}`} className="font-semibold hover:underline">{post.author_name}</Link>
    ) : (
      <span className="font-semibold">{post.author_name}</span>
    );
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm">
            {nameNode} <Badge>{tn(post.author_role)}</Badge>
          </p>
          <p className="text-xs text-gray-500">{format.dateTime(new Date(post.created_at), { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        {mine ? (
          <form action={deletePost}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={post.id} />
            <input type="hidden" name="return_to" value={returnTo} />
            <button className="text-xs text-gray-500 hover:text-red-700">{t("delete")}</button>
          </form>
        ) : (
          <ReportMenu locale={locale} targetType="post" targetId={post.id} blockUserId={post.author_id} returnTo={returnTo} />
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm">{post.body}</p>
      {post.video_url ? (
        <a href={post.video_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand underline">
          🎬 {post.video_url}
        </a>
      ) : null}
    </Card>
  );
}
