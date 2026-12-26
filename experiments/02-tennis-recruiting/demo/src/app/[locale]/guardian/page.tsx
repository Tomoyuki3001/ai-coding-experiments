import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { IdUploadForm } from "@/components/IdUploadForm";
import { StatusBadge } from "@/components/StatusBadge";
import { Alert, Badge, Card, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";
import { paren } from "@/lib/format";

export default async function GuardianDashboardPage({ params, searchParams }: PageProps<"/[locale]/guardian">) {
  const { locale } = await params;
  const { error, done } = await searchParams;
  const { supabase, userId } = await requireSession(locale, ["guardian"]);
  const t = await getTranslations("guardian");
  const format = await getFormatter();

  const [{ data: links }, { data: docs }] = await Promise.all([
    supabase.from("guardian_links").select("player_id, linked_at").eq("guardian_id", userId).is("released_at", null),
    supabase.from("identity_documents").select("status, uploaded_at").eq("owner_id", userId).order("uploaded_at", { ascending: false }),
  ]);
  const playerIds = (links ?? []).map((l) => l.player_id);
  const [{ data: children }, { data: conversations }] = await Promise.all([
    supabase.from("players").select("*").in("profile_id", playerIds),
    supabase
      .from("conversations")
      .select("id, player_id, last_message_at, recruiters(title, universities(name), profiles(display_name))")
      .in("player_id", playerIds)
      .order("last_message_at", { ascending: false }),
  ]);
  const openDates = Object.fromEntries(
    await Promise.all(
      (children ?? []).map(async (c) => [c.profile_id, (await supabase.rpc("contact_open_date", { pid: c.profile_id })).data] as const),
    ),
  );
  const latestDoc = docs?.[0];
  const needsDoc = !latestDoc || latestDoc.status === "rejected";

  return (
    <div className="space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("uploaded")}</Alert> : null}

      <Card>
        <h2 className="font-semibold">{t("yourId")}</h2>
        {latestDoc ? (
          <p className="mt-2 text-sm">
            <StatusBadge status={latestDoc.status} />{" "}
            <span className="text-gray-600">{format.dateTime(new Date(latestDoc.uploaded_at), { dateStyle: "medium" })}</span>
          </p>
        ) : null}
        {needsDoc ? (
          <div className="mt-3">
            <p className="mb-3 text-sm text-gray-600">{t("idBody")}</p>
            <IdUploadForm locale={locale} returnTo="/guardian" />
          </div>
        ) : null}
      </Card>

      {(children ?? []).map((c) => {
        const od = openDates[c.profile_id];
        const convs = (conversations ?? []).filter((cv) => cv.player_id === c.profile_id);
        return (
          <Card key={c.profile_id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{locale === "ja" ? c.name_ja : c.name_en}</h2>
              <StatusBadge status={c.verification_status} />
            </div>
            <p className="mt-1 text-sm text-gray-600">
              {t("contactOpen", { date: od ? format.dateTime(new Date(od + "T00:00:00"), { dateStyle: "long" }) : "-" })}
            </p>
            <h3 className="mt-4 text-sm font-semibold">{t("conversations")}</h3>
            {convs.length === 0 ? (
              <p className="mt-1 text-sm text-gray-500">{t("noConversations")}</p>
            ) : (
              <ul className="mt-2 divide-y divide-gray-100 text-sm">
                {convs.map((cv) => {
                  const r = cv.recruiters;
                  const name = r?.profiles?.display_name;
                  return (
                    <li key={cv.id} className="flex items-center justify-between py-2">
                      <span>
                        {name}
                        {paren(locale, `${r?.universities?.name ?? ""} / ${r?.title ?? ""}`)}
                      </span>
                      <Link href={`/guardian/conversations/${cv.id}`} className="text-brand underline">
                        {t("view")}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        );
      })}

      <Card className="bg-gray-50">
        <h2 className="font-semibold">
          {t("digestTitle")} <Badge>{t("designOnly")}</Badge>
        </h2>
        <p className="mt-1 text-sm text-gray-600">{t("digestBody")}</p>
      </Card>
    </div>
  );
}
