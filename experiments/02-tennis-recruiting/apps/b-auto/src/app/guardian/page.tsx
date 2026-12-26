import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, Notice, PageTitle, StatusBadge } from "@/components/ui";
import { MessageBubble } from "@/components/MessageBubble";

export default async function GuardianPage() {
  const { supabase, user } = await requireViewer(["parent"]);
  const t = await getTranslations("guardian");

  const { data: links } = await supabase
    .from("guardian_links")
    .select("id, player_id, status")
    .eq("guardian_id", user.id);
  const childIds = (links ?? []).map((l) => l.player_id);
  const { data: children } = childIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", childIds)
    : { data: [] };
  const childNames = new Map((children ?? []).map((c) => [c.id, c.display_name]));

  // 承認済みの紐づけのある子どものメッセージ（RLS で保護者にも読める）
  const approvedIds = (links ?? []).filter((l) => l.status === "approved").map((l) => l.player_id);
  const { data: messages } = approvedIds.length
    ? await supabase
        .from("messages")
        .select("id, sender_id, recipient_id, body, source_locale, translated_body, created_at")
        .or(approvedIds.map((id) => `sender_id.eq.${id},recipient_id.eq.${id}`).join(","))
        .order("created_at", { ascending: true })
    : { data: [] };

  const peopleIds = [...new Set((messages ?? []).flatMap((m) => [m.sender_id, m.recipient_id]))];
  const { data: people } = peopleIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", peopleIds)
    : { data: [] };
  const names = new Map((people ?? []).map((p) => [p.id, p.display_name]));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle sub={t("dashboardSub")}>{t("dashboardTitle")}</PageTitle>

      {(links ?? []).length === 0 && <Empty>{t("noChildren")}</Empty>}

      {(links ?? []).map((l) => {
        const childName = childNames.get(l.player_id) ?? "";
        const childMessages = (messages ?? []).filter((m) => m.sender_id === l.player_id || m.recipient_id === l.player_id);
        // 相手（リクルーター）ごとにまとめる
        const byOther = new Map<string, typeof childMessages>();
        for (const m of childMessages) {
          const other = m.sender_id === l.player_id ? m.recipient_id : m.sender_id;
          byOther.set(other, [...(byOther.get(other) ?? []), m]);
        }
        return (
          <section key={l.id} className="card space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold">
                <Link href={`/users/${l.player_id}`} className="hover:text-court">{childName}</Link>
              </h2>
              <StatusBadge status={l.status} />
            </div>
            {l.status !== "approved" ? (
              <Notice tone="warn">{t("waitingApproval")}</Notice>
            ) : byOther.size === 0 ? (
              <Empty>{t("noMessages")}</Empty>
            ) : (
              [...byOther.entries()].map(([other, ms]) => (
                <div key={other} className="space-y-2">
                  <h3 className="text-sm font-semibold">
                    {t("conversationWith", { name: names.get(other) ?? "" })}
                    <span className="ml-2 text-xs font-normal text-neutral-500">{t("messageCount", { count: ms.length })}</span>
                  </h3>
                  <ul className="space-y-2 rounded-lg bg-neutral-50 p-3">
                    {ms.map((m) => (
                      <MessageBubble key={m.id} m={m} mine={m.sender_id === l.player_id} senderName={names.get(m.sender_id)} />
                    ))}
                  </ul>
                </div>
              ))
            )}
          </section>
        );
      })}

      <Notice>{t("readOnlyNote")}</Notice>
      <details className="card text-sm">
        <summary className="cursor-pointer font-semibold">{t("plannedTitle")}</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">
          <li>{t("plannedDigest")}</li>
          <li>{t("plannedUnlink")}</li>
        </ul>
      </details>
    </div>
  );
}
