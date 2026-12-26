import { getFormatter, getTranslations } from "next-intl/server";
import { handleReport } from "@/app/[locale]/social-actions";
import { FormError } from "@/components/FormError";
import { Alert, Badge, btn, btnSecondary, Card, PageTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";

export default async function AdminReportsPage({ params, searchParams }: PageProps<"/[locale]/admin/reports">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase } = await requireSession(locale, ["admin"]);
  const t = await getTranslations("admin");
  const format = await getFormatter();

  const { data: reports } = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(100);
  const reporterIds = (reports ?? []).map((r) => r.reporter_id);
  const { data: people } = await supabase.from("profiles").select("id, display_name").in("id", reporterIds);
  const names = new Map((people ?? []).map((p) => [p.id, p.display_name]));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle sub={t("reportsSub")}>{t("reportsTitle")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}
      {(reports ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("none")}</p> : null}
      {(reports ?? []).map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              <Badge color={r.status === "open" ? "amber" : "gray"}>{t(`reportStatus.${r.status}`)}</Badge>{" "}
              <Badge>{t(`reportTarget.${r.target_type}`)}</Badge>{" "}
              <code className="text-xs text-gray-500">{r.target_id}</code>
            </span>
            <span className="text-xs text-gray-500">
              {names.get(r.reporter_id)} ・ {format.dateTime(new Date(r.created_at), { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm">{r.reason}</p>
          {r.status === "open" ? (
            <div className="mt-3 flex gap-2">
              {(["resolved", "dismissed"] as const).map((s) => (
                <form key={s} action={handleReport}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={s} />
                  <button className={s === "resolved" ? btn : btnSecondary}>{t(`reportAction.${s}`)}</button>
                </form>
              ))}
            </div>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
