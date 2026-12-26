import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { timeAgo } from "@/components/cards";

/** メール送信モックの受信箱。実際のメールは送られず mail_outbox テーブルに記録される */
export default async function MailPage() {
  const { supabase, profile } = await requireViewer();
  const { t, locale } = await getDict();
  const { data: mails } = await supabase
    .from("mail_outbox")
    .select("*")
    .eq("to_user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">{t.mail.title}</h1>
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{t.mail.note}</p>
      {(mails ?? []).length === 0 && <p className="text-stone-500">{t.common.none}</p>}
      {(mails ?? []).map((m) => (
        <article key={m.id} className="card">
          <header className="mb-2 flex flex-wrap gap-2 text-xs text-stone-500">
            <span>To: {m.to_email}</span>
            <time className="ml-auto">{timeAgo(m.created_at, locale)}</time>
          </header>
          <h2 className="font-semibold">{m.subject}</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-stone-700">{m.body}</p>
        </article>
      ))}
    </div>
  );
}
