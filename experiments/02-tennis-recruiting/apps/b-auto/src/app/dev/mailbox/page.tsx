import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { Empty, Notice, PageTitle } from "@/components/ui";
import { formatDateTime } from "@/lib/labels";

// メール送信のモック。実際には送らず、mock_emails テーブルに記録した内容をここで見る
export default async function MailboxPage() {
  const t = await getTranslations("mailbox");
  const locale = await getLocale();
  const supabase = await createClient();
  const { data: emails } = await supabase.from("mock_emails").select("*").order("created_at", { ascending: false }).limit(50);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <Notice tone="warn">{t("devOnly")}</Notice>
      {emails && emails.length > 0 ? (
        <ul className="space-y-3">
          {emails.map((e) => (
            <li key={e.id} className="card space-y-2 text-sm">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-neutral-500">
                <span>To: {e.to_email}</span>
                <span>{formatDateTime(e.created_at, locale)}</span>
              </div>
              <p className="font-semibold">{e.subject}</p>
              <div className="whitespace-pre-wrap text-neutral-700">
                {e.body.split("\n").map((line, i) =>
                  line.startsWith("/guardian/accept?token=") ? (
                    <Link key={i} href={line} className="block text-court underline">{line}</Link>
                  ) : (
                    <p key={i}>{line}</p>
                  ),
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{t("empty")}</Empty>
      )}
    </div>
  );
}
