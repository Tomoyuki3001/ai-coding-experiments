import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-neutral-900">{children}</h1>
      {sub && <p className="mt-1 text-sm text-neutral-600">{sub}</p>}
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  unsubmitted: "bg-neutral-100 text-neutral-700",
  under_review: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("status");
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] ?? ""}`}>
      {t(status)}
    </span>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "court" | "amber" | "red" | "emerald" }) {
  const tones = {
    neutral: "bg-neutral-100 text-neutral-700",
    court: "bg-court-light text-court-dark",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-800",
    emerald: "bg-emerald-100 text-emerald-800",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" | "error" | "success" }) {
  const tones = {
    info: "border-sky-200 bg-sky-50 text-sky-900",
    warn: "border-amber-200 bg-amber-50 text-amber-900",
    error: "border-red-200 bg-red-50 text-red-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
  return <div className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">{children}</p>;
}

// クエリ文字列の ?error=xxx / ?ok=xxx を表示する
export function FlashMessage({ error, ok }: { error?: string; ok?: string }) {
  const t = useTranslations("flash");
  if (error) return <Notice tone="error">{t.has(error) ? t(error) : t("unknown")}</Notice>;
  if (ok) return <Notice tone="success">{t.has(ok) ? t(ok) : t("saved")}</Notice>;
  return null;
}
