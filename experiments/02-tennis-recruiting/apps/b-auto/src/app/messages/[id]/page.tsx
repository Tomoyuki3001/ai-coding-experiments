import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { Empty, FlashMessage, Notice } from "@/components/ui";
import { MessageBubble } from "@/components/MessageBubble";
import { SubmitButton } from "@/components/SubmitButton";
import { formatDate } from "@/lib/labels";
import { sendMessage } from "../actions";

export default async function ThreadPage({ params, searchParams }: PageProps<"/messages/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, user, profile } = await requireViewer(["player", "recruiter"]);
  const t = await getTranslations();
  const locale = await getLocale();

  const { data: other } = await supabase.from("profiles").select("id, display_name, role").eq("id", id).maybeSingle();
  if (!other || other.id === user.id) notFound();

  const [{ data: messages }, { data: reason }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, sender_id, body, source_locale, translated_body, created_at")
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${id}),and(sender_id.eq.${id},recipient_id.eq.${user.id})`)
      .order("created_at", { ascending: true }),
    supabase.rpc("message_block_reason", { recipient: id }),
  ]);

  // 既読にする
  await supabase.from("messages").update({ read_at: new Date().toISOString() }).eq("recipient_id", user.id).eq("sender_id", id).is("read_at", null);

  // 未成年の選手とのやり取りかどうか（保護者が閲覧できることを明示する）
  const playerId = profile.role === "player" ? user.id : other.role === "player" ? id : null;
  const [{ data: minor }, { data: openDate }] = playerId
    ? await Promise.all([supabase.rpc("is_minor", { pid: playerId }), supabase.rpc("contact_open_date", { pid: playerId })])
    : [{ data: false }, { data: null }];

  // 選手が契約済みで、相手が契約先以外の大学のリクルーターなら、返信が来ないことを伝える
  let committedElsewhere: string | null = null;
  if (profile.role === "player" && other.role === "recruiter") {
    const [{ data: c }, { data: r }] = await Promise.all([
      supabase.from("player_commitments").select("university_id, universities(name, name_ja)").eq("player_id", user.id).maybeSingle(),
      supabase.from("recruiters").select("university_id").eq("id", id).maybeSingle(),
    ]);
    if (c && c.universities && c.university_id !== r?.university_id) {
      committedElsewhere = locale === "ja" && c.universities.name_ja ? c.universities.name_ja : c.universities.name;
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <Link href="/messages" className="text-sm text-neutral-500 hover:text-neutral-800">← {t("messages.title")}</Link>
        <h1 className="text-xl font-bold">
          <Link href={`/users/${id}`} className="hover:text-court">{other.display_name}</Link>
        </h1>
      </div>

      {minor && <Notice>{t("contact.guardianCanRead")}</Notice>}
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />

      {messages && messages.length > 0 ? (
        <ul className="space-y-2">
          {messages.map((m) => (
            <MessageBubble key={m.id} m={m} mine={m.sender_id === user.id} />
          ))}
        </ul>
      ) : (
        <Empty>{t("messages.noMessages")}</Empty>
      )}

      {reason === null ? (
        <form action={sendMessage} className="card space-y-2">
          <input type="hidden" name="recipient_id" value={id} />
          <textarea name="body" required rows={3} maxLength={4000} placeholder={t("messages.placeholder")} className="input" />
          <div className="flex items-center gap-2">
            <p className="text-xs text-neutral-500">{t("messages.translationNote")}</p>
            <SubmitButton className="btn-primary ml-auto">{t("messages.sendButton")}</SubmitButton>
          </div>
          {committedElsewhere && (
            <p className="text-xs text-amber-700">{t("contact.committedNoReply", { university: committedElsewhere })}</p>
          )}
          {profile.role === "player" && !committedElsewhere && openDate && new Date(openDate) > new Date() && (
            <p className="text-xs text-amber-700">{t("contact.playerBefore", { date: formatDate(openDate, locale) })}</p>
          )}
        </form>
      ) : (
        <Notice tone="warn">
          {reason === "before_contact_date" && openDate
            ? t("contact.recruiterBefore", { date: formatDate(openDate, locale) })
            : t(`contact.reason_${reason}`)}
        </Notice>
      )}
    </div>
  );
}
