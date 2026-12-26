import { getFormatter, getTranslations } from "next-intl/server";
import { ReportMenu } from "./ReportMenu";

export type MessageView = {
  id: string;
  sender_id: string;
  body: string;
  body_lang: "ja" | "en";
  translated_body: string | null;
  created_at: string;
};

// 原文と翻訳（モック）を並べて表示する。viewerLocale と違う言語のメッセージは翻訳を主に見せる
export async function MessageList({
  messages,
  names,
  selfId,
  viewerLocale,
  reportReturnTo,
}: {
  messages: MessageView[];
  names: Record<string, string>;
  selfId: string | null;
  viewerLocale: string;
  reportReturnTo?: string;
}) {
  const t = await getTranslations("messages");
  const format = await getFormatter();
  if (messages.length === 0) return <p className="text-sm text-gray-500">{t("empty")}</p>;

  return (
    <ul className="space-y-3">
      {messages.map((m) => {
        const mine = m.sender_id === selfId;
        const showTranslation = m.body_lang !== viewerLocale && m.translated_body;
        return (
          <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${mine ? "bg-brand text-white" : "border border-gray-200 bg-white"}`}>
              <p className={`text-xs ${mine ? "text-emerald-100" : "text-gray-500"}`}>
                {names[m.sender_id] ?? "?"} ・ {format.dateTime(new Date(m.created_at), { dateStyle: "medium", timeStyle: "short" })}
              </p>
              <p className="mt-1 whitespace-pre-wrap">{showTranslation ? m.translated_body : m.body}</p>
              {showTranslation ? (
                <details className={`mt-1 text-xs ${mine ? "text-emerald-100" : "text-gray-500"}`}>
                  <summary className="cursor-pointer">{t("showOriginal")}</summary>
                  <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                </details>
              ) : null}
              {!mine && reportReturnTo ? (
                <div className="mt-1">
                  <ReportMenu locale={viewerLocale} targetType="message" targetId={m.id} returnTo={reportReturnTo} />
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
