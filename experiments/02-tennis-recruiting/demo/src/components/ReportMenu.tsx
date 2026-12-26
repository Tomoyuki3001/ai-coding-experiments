import { getTranslations } from "next-intl/server";
import { submitReport, toggleBlock } from "@/app/[locale]/social-actions";
import { btnDanger, input } from "./ui";

// 通報（とブロック）の小さなメニュー。details で開閉する
export async function ReportMenu({
  locale,
  targetType,
  targetId,
  blockUserId,
  returnTo,
}: {
  locale: string;
  targetType: "profile" | "post" | "message";
  targetId: string;
  blockUserId?: string;
  returnTo: string;
}) {
  const t = await getTranslations("social");
  return (
    <details className="text-xs text-gray-500">
      <summary className="cursor-pointer select-none hover:text-gray-800">{t("reportMenu")}</summary>
      <div className="mt-2 space-y-2 rounded-md border border-gray-200 bg-white p-3 text-left">
        <form action={submitReport} className="space-y-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="target_type" value={targetType} />
          <input type="hidden" name="target_id" value={targetId} />
          <input type="hidden" name="return_to" value={returnTo} />
          <textarea className={input} name="reason" rows={2} required maxLength={1000} placeholder={t("reportReason")} />
          <button className={btnDanger}>{t("report")}</button>
        </form>
        {blockUserId ? (
          <form action={toggleBlock}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="target_id" value={blockUserId} />
            <input type="hidden" name="mode" value="block" />
            <button className={btnDanger}>{t("block")}</button>
            <p className="mt-1">{t("blockNote")}</p>
          </form>
        ) : null}
      </div>
    </details>
  );
}
