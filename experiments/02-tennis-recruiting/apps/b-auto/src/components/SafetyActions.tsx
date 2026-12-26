import { getTranslations } from "next-intl/server";
import { blockUser, reportUser } from "@/app/social-actions";
import { SubmitButton } from "./SubmitButton";

// 通報・ブロック
export async function SafetyActions({ targetId, back }: { targetId: string; back: string }) {
  const t = await getTranslations("safety");
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-neutral-500 hover:text-neutral-800">{t("menu")}</summary>
      <div className="mt-3 space-y-3 rounded-lg border border-neutral-200 p-3">
        <form action={reportUser} className="space-y-2">
          <input type="hidden" name="target_id" value={targetId} />
          <input type="hidden" name="back" value={back} />
          <label className="label" htmlFor="reason">{t("reportReason")}</label>
          <textarea id="reason" name="reason" rows={2} required maxLength={1000} className="input" />
          <SubmitButton className="btn-secondary">{t("report")}</SubmitButton>
        </form>
        <form action={blockUser}>
          <input type="hidden" name="target_id" value={targetId} />
          <p className="mb-2 text-xs text-neutral-600">{t("blockNote")}</p>
          <SubmitButton className="btn-danger">{t("block")}</SubmitButton>
        </form>
      </div>
    </details>
  );
}
