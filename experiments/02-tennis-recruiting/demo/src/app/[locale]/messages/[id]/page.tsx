import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { MessageList } from "@/components/MessageList";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateFromReason } from "@/lib/contact";
import { requireSession } from "@/lib/session";
import { sendMessage } from "../actions";

export default async function ConversationPage({ params, searchParams }: PageProps<"/[locale]/messages/[id]">) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const { supabase, profile, userId, player } = await requireSession(locale, ["player", "recruiter"]);
  const t = await getTranslations("messages");
  const tc = await getTranslations("contact");
  const format = await getFormatter();

  const { data: conv } = await supabase.from("conversations").select("*").eq("id", id).maybeSingle();
  if (!conv) notFound();

  const [{ data: messages }, { data: people }, { data: openDate }, { data: reason }, { data: guardians }, { data: recruiterRow }, { data: phrases }] = await Promise.all([
    supabase.from("messages").select("*").eq("conversation_id", id).order("created_at"),
    supabase.from("profiles").select("id, display_name").in("id", [conv.player_id, conv.recruiter_id]),
    supabase.rpc("contact_open_date", { pid: conv.player_id }),
    profile.role === "recruiter" ? supabase.rpc("recruiter_contact_block_reason", { pid: conv.player_id }) : Promise.resolve({ data: null }),
    profile.role === "player" ? supabase.from("guardian_links").select("guardian_id").eq("player_id", userId).is("released_at", null) : Promise.resolve({ data: null }),
    player?.committed_university_id
      ? supabase.from("recruiters").select("university_id").eq("profile_id", conv.recruiter_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("demo_phrases").select("*").eq("sender_role", profile.role).order("sort"),
  ]);
  // 契約済みの選手が、契約先以外の大学のリクルーターとの会話を開いたとき
  const otherUniversityAfterCommit =
    !!player?.committed_university_id && !!recruiterRow && recruiterRow.university_id !== player.committed_university_id;
  const names = Object.fromEntries((people ?? []).map((p) => [p.id, p.display_name]));
  const other = profile.role === "player" ? conv.recruiter_id : conv.player_id;
  const dateText = openDate ? format.dateTime(new Date(openDate + "T00:00:00"), { dateStyle: "long" }) : "";
  const beforeOpen = openDate ? new Date(openDate + "T00:00:00") > new Date() : false;

  const contact = profile.role === "recruiter" ? contactStateFromReason(reason as string | null, openDate) : null;
  const canSend = profile.role === "player" || contact?.kind === "open";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/messages" className="text-sm text-brand underline">← {t("back")}</Link>
      <PageTitle>{names[other] ?? "?"}</PageTitle>
      <FormError code={error} />

      {profile.role === "player" && beforeOpen ? <Alert>{t("playerBeforeOpen", { date: dateText })}</Alert> : null}
      {otherUniversityAfterCommit ? <Alert>{t("playerCommittedOther")}</Alert> : null}
      {profile.role === "player" && (guardians ?? []).length > 0 ? <Alert tone="warning">{t("guardianVisible")}</Alert> : null}
      {contact && contact.kind !== "open" ? (
        <Alert tone="warning">
          {contact.kind === "before_open_date"
            ? tc("beforeOpenDate", { date: dateText })
            : contact.kind === "recruiter_not_verified"
              ? tc("notVerifiedLong")
              : contact.kind === "committed"
                ? tc("committedLong")
                : tc(`reason.${contact.reason}`)}
        </Alert>
      ) : null}

      <Card>
        <MessageList messages={messages ?? []} names={names} selfId={userId} viewerLocale={locale} />
      </Card>

      <Card>
        <form action={sendMessage} className="space-y-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="conversation_id" value={id} />
          <label className={label} htmlFor="body">{canSend ? t("choosePhrase") : t("cannotSend")}</label>
          <select className={input} id="body" name="body" disabled={!canSend}>
            {(phrases ?? []).map((p) => (
              <option key={p.body} value={p.body}>
                {locale === p.lang ? p.body : p.translated_body.replace(/^\[.*?\] /, "")}
              </option>
            ))}
          </select>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">{t("translationNote")}</p>
            <button className={btn} disabled={!canSend}>{t("send")}</button>
          </div>
        </form>
      </Card>
    </div>
  );
}
