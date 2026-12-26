import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { timeAgo } from "@/components/cards";

export default async function MessagesPage() {
  const { supabase, profile: me } = await requireViewer();
  const { t, locale } = await getDict();
  const { data: conversations } = await supabase
    .from("conversations")
    .select(
      "id, last_message_at, player:player_profiles(id, profile:profiles!inner(display_name)), recruiter:recruiter_profiles(id, university, profile:profiles!inner(display_name))",
    )
    .order("last_message_at", { ascending: false });

  const { data: unread } = await supabase
    .from("messages")
    .select("conversation_id")
    .is("read_at", null)
    .neq("sender_id", me.id);
  const unreadCount = new Map<string, number>();
  (unread ?? []).forEach((m) => unreadCount.set(m.conversation_id, (unreadCount.get(m.conversation_id) ?? 0) + 1));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">{t.messages.title}</h1>
      {(conversations ?? []).length === 0 && <p className="text-stone-500">{t.messages.empty}</p>}
      <ul className="space-y-2">
        {(conversations ?? []).map((c) => {
          const other = me.role === "player" ? c.recruiter : c.player;
          const sub = me.role === "player" ? c.recruiter?.university : null;
          const n = unreadCount.get(c.id) ?? 0;
          return (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`} className="card flex items-center gap-3 hover:border-court">
                <div>
                  <p className="font-semibold">{other?.profile.display_name}</p>
                  {sub && <p className="text-xs text-stone-500">{sub}</p>}
                </div>
                {n > 0 && <span className="badge bg-court text-white">{n}</span>}
                <time className="ml-auto text-xs text-stone-400">{timeAgo(c.last_message_at, locale)}</time>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
