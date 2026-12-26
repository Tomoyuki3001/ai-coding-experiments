import { getFormatter, getTranslations } from "next-intl/server";
import type { ContactState } from "@/lib/contact";
import { Badge } from "./ui";

export async function ContactBadge({ state }: { state: ContactState }) {
  const t = await getTranslations("contact");
  const format = await getFormatter();
  switch (state.kind) {
    case "open":
      return <Badge color="green">{t("open")}</Badge>;
    case "before_open_date":
      return (
        <Badge color="amber">
          {t("from", { date: format.dateTime(new Date(state.date + "T00:00:00"), { dateStyle: "medium" }) })}
        </Badge>
      );
    case "recruiter_not_verified":
      return <Badge color="gray">{t("needVerification")}</Badge>;
    case "committed":
      return <Badge color="red">{t("reason.committed")}</Badge>;
    default:
      return <Badge color="red">{t(`reason.${state.reason}`)}</Badge>;
  }
}
