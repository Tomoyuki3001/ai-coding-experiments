import { getLocale, getTranslations } from "next-intl/server";
import { formatDateTime } from "@/lib/labels";

export type Message = {
  id: string;
  sender_id: string;
  body: string;
  source_locale: string;
  translated_body: string | null;
  created_at: string;
};

// 原文と翻訳を並べて表示する。読み手の言語と違う原文なら翻訳を先に出す
export async function MessageBubble({ m, mine, senderName }: { m: Message; mine: boolean; senderName?: string }) {
  const t = await getTranslations("messages");
  const locale = await getLocale();
  const preferTranslation = m.translated_body && m.source_locale !== locale;

  return (
    <li className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "bg-court text-white" : "border border-neutral-200 bg-white"}`}>
        {senderName && <p className={`mb-1 text-xs font-semibold ${mine ? "text-white/80" : "text-neutral-500"}`}>{senderName}</p>}
        <p className="whitespace-pre-wrap">{preferTranslation ? m.translated_body : m.body}</p>
        {m.translated_body && (
          <details className={`mt-1 text-xs ${mine ? "text-white/80" : "text-neutral-500"}`}>
            <summary className="cursor-pointer">{preferTranslation ? t("showOriginal") : t("showTranslation")}</summary>
            <p className="mt-1 whitespace-pre-wrap">{preferTranslation ? m.body : m.translated_body}</p>
          </details>
        )}
        <p className={`mt-1 text-right text-[10px] ${mine ? "text-white/70" : "text-neutral-400"}`}>{formatDateTime(m.created_at, locale)}</p>
      </div>
    </li>
  );
}
