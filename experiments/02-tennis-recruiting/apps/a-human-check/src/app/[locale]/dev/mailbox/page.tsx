import { getFormatter, getTranslations } from "next-intl/server";
import { Alert, Card, PageTitle } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

// 開発用のモック受信箱。アプリから「送った」メールはすべてここに届く
export default async function MockMailboxPage() {
  const t = await getTranslations("mailbox");
  const format = await getFormatter();
  const supabase = await createClient();
  const { data: emails } = await supabase.rpc("dev_list_mock_emails");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <Alert tone="warning">{t("devOnly")}</Alert>
      {(emails ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("empty")}</p> : null}
      {(emails ?? []).map((m) => (
        <Card key={m.id}>
          <p className="text-xs text-gray-500">
            To: {m.to_email} ・ {format.dateTime(new Date(m.created_at), { dateStyle: "medium", timeStyle: "short" })}
          </p>
          <p className="mt-1 font-semibold">{m.subject}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{m.body}</p>
          {m.related_url ? (
            <a href={m.related_url} className="mt-2 inline-block text-sm text-brand underline">
              {m.related_url}
            </a>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
