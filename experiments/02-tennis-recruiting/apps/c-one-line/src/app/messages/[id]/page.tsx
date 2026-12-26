import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { timeAgo } from "@/components/cards";
import { Composer } from "./composer";
import { LiveRefresh } from "./live-refresh";

export default async function ConversationPage(props: PageProps<"/messages/[id]">) {
  const { id } = await props.params;
  if (!z.guid().safeParse(id).success) notFound();
  const { supabase, profile: me } = await requireViewer();
  const { t, locale } = await getDict();

  const { data: conv } = await supabase
    .from("conversations")
    .select("id, player_id, recruiter_id, player:player_profiles(id, profile:profiles!inner(display_name)), recruiter:recruiter_profiles(id, university, profile:profiles!inner(display_name))")
    .eq("id", id)
    .maybeSingle();
  if (!conv) notFound(); // RLS により参加者以外には見えない

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(500);

  // 相手からの未読を既読にする
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", id)
    .neq("sender_id", me.id)
    .is("read_at", null);

  // 選手が他大学と契約済みなら、このリクルーターには入力欄を出さない（送信はサーバー側でも拒否される）
  const { data: mayMessage } =
    me.id === conv.recruiter_id
      ? await supabase.rpc("recruiter_may_message", { p_player: conv.player_id, p_recruiter: conv.recruiter_id })
      : { data: true };

  const otherId = me.id === conv.player_id ? conv.recruiter_id : conv.player_id;
  const otherName = me.id === conv.player_id ? conv.recruiter?.profile.display_name : conv.player?.profile.display_name;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <LiveRefresh conversationId={id} />
      <div className="flex items-center gap-3">
        <Link href="/messages" className="text-sm text-stone-500 hover:text-court">← {t.common.back}</Link>
        <h1 className="text-xl font-bold">
          <Link href={`/u/${otherId}`} className="hover:text-court">{otherName}</Link>
        </h1>
      </div>
      <p className="text-xs text-stone-500">{t.messages.translationNote}</p>
      <ol className="space-y-3">
        {(messages ?? []).map((m) => {
          const mine = m.sender_id === me.id;
          // 自分の送信は原文、相手の送信は自分の言語で読める方を大きく表示し、もう一方を小さく添える
          const primary = mine || m.source_lang === locale || !m.translated_body ? m.body : m.translated_body;
          const secondary = primary === m.body ? m.translated_body : m.body;
          const secondaryLabel = primary === m.body ? t.messages.translated : t.messages.original;
          return (
            <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${mine ? "bg-court text-white" : "border border-stone-200 bg-white"}`}>
                <p className="whitespace-pre-wrap">{primary}</p>
                {secondary && (
                  <p className={`mt-1 border-t pt-1 text-xs whitespace-pre-wrap ${mine ? "border-white/30 text-white/75" : "border-stone-200 text-stone-500"}`}>
                    <span className="font-semibold">{secondaryLabel}: </span>
                    {secondary}
                  </p>
                )}
                <time className={`mt-1 block text-right text-[10px] ${mine ? "text-white/60" : "text-stone-400"}`}>
                  {timeAgo(m.created_at, locale)}
                  {mine && m.read_at ? " ✓✓" : ""}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
      {mayMessage === true ? (
        <Composer t={t} conversationId={id} />
      ) : (
        <p className="card text-sm text-stone-600">{t.profile.committedOther}</p>
      )}
    </div>
  );
}
