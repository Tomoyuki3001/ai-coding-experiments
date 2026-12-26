import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, PageTitle } from "@/components/ui";
import { formatDateTime } from "@/lib/labels";

export default async function MessagesPage() {
  const { supabase, user } = await requireViewer(["player", "recruiter"]);
  const t = await getTranslations("messages");
  const tr = await getTranslations("role");
  const locale = await getLocale();

  const { data: messages } = await supabase
    .from("messages")
    .select("id, sender_id, recipient_id, body, translated_body, source_locale, created_at, read_at")
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(500);

  // 相手ごとにまとめる（最新のメッセージと未読数）
  const threads = new Map<string, { last: NonNullable<typeof messages>[number]; unread: number }>();
  for (const m of messages ?? []) {
    const other = m.sender_id === user.id ? m.recipient_id : m.sender_id;
    const th = threads.get(other) ?? { last: m, unread: 0 };
    if (m.recipient_id === user.id && !m.read_at) th.unread += 1;
    threads.set(other, th);
  }
  const otherIds = [...threads.keys()];
  const { data: others } = otherIds.length
    ? await supabase.from("profiles").select("id, display_name, role").in("id", otherIds)
    : { data: [] };
  const names = new Map((others ?? []).map((o) => [o.id, o]));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      {threads.size === 0 ? (
        <Empty>{t("noThreads")}</Empty>
      ) : (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {[...threads.entries()].map(([other, th]) => {
            const preview = th.last.translated_body && th.last.source_locale !== locale ? th.last.translated_body : th.last.body;
            return (
              <li key={other}>
                <Link href={`/messages/${other}`} className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-50">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {names.get(other)?.display_name}
                      {names.get(other) && <span className="ml-2 text-xs font-normal text-neutral-500">{tr(names.get(other)!.role)}</span>}
                    </p>
                    <p className="truncate text-sm text-neutral-600">{preview}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-500">{formatDateTime(th.last.created_at, locale)}</p>
                    {th.unread > 0 && <span className="mt-1 inline-block rounded-full bg-red-600 px-2 text-xs font-bold text-white">{th.unread}</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
