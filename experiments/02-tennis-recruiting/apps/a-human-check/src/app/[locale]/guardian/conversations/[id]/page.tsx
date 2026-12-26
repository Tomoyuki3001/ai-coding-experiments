import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { MessageList } from "@/components/MessageList";
import { Alert, Card, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";

export default async function GuardianConversationPage({ params, searchParams }: PageProps<"/[locale]/guardian/conversations/[id]">) {
  const { locale, id } = await params;
  const { reported } = await searchParams;
  const { supabase, userId } = await requireSession(locale, ["guardian"]);
  const t = await getTranslations("guardian");

  const { data: conv } = await supabase.from("conversations").select("*").eq("id", id).maybeSingle();
  if (!conv) notFound(); // RLS により、自分の子どもの会話以外は見えない

  const [{ data: messages }, { data: people }] = await Promise.all([
    supabase.from("messages").select("*").eq("conversation_id", id).order("created_at"),
    supabase.from("profiles").select("id, display_name").in("id", [conv.player_id, conv.recruiter_id]),
  ]);
  const names = Object.fromEntries((people ?? []).map((p) => [p.id, p.display_name]));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/guardian" className="text-sm text-brand underline">← {t("back")}</Link>
      <PageTitle sub={`${names[conv.player_id]} ⇔ ${names[conv.recruiter_id]}`}>{t("conversationTitle")}</PageTitle>
      <Alert>{t("readOnly")}</Alert>
      {reported ? <Alert tone="success">{t("reported")}</Alert> : null}
      <Card>
        <MessageList messages={messages ?? []} names={names} selfId={userId} viewerLocale={locale} reportReturnTo={`/guardian/conversations/${id}`} />
      </Card>
    </div>
  );
}
