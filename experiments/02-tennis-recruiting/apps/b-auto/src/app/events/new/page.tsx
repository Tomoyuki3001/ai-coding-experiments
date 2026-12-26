import { getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { FlashMessage, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { createEvent } from "../actions";

export default async function NewEventPage({ searchParams }: PageProps<"/events/new">) {
  const sp = await searchParams;
  await requireViewer(["recruiter", "parent", "admin"]);
  const t = await getTranslations("events");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle sub={t("createSub")}>{t("create")}</PageTitle>
      <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} />
      <form action={createEvent} className="card grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">{t("fieldTitle")}</label>
          <input id="title" name="title" required className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="organizer">{t("organizer")}</label>
          <input id="organizer" name="organizer" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="venue">{t("venue")}</label>
          <input id="venue" name="venue" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="city">{t("city")}</label>
          <input id="city" name="city" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="starts_at">{t("startsAt")}</label>
          <input id="starts_at" name="starts_at" type="datetime-local" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="ends_at">{t("endsAt")}</label>
          <input id="ends_at" name="ends_at" type="datetime-local" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">{t("description")}</label>
          <textarea id="description" name="description" rows={4} className="input" />
        </div>
        <p className="text-xs text-neutral-500 sm:col-span-2">{t("noApplicationNote")}</p>
        <div className="sm:col-span-2">
          <SubmitButton>{t("create")}</SubmitButton>
        </div>
      </form>
    </div>
  );
}
