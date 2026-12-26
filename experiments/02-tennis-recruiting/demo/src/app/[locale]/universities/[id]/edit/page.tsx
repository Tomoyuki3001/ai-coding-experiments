import { getTranslations } from "next-intl/server";
import { updateUniversity } from "@/app/[locale]/social-actions";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";

export default async function EditUniversityPage({ params, searchParams }: PageProps<"/[locale]/universities/[id]/edit">) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const { supabase, recruiter } = await requireSession(locale, ["recruiter"]);
  const t = await getTranslations("universities");
  const { data: u } = await supabase.from("universities").select("*").eq("id", id).maybeSingle();
  const canEdit = u && recruiter?.university_id === id && recruiter.verification_status === "approved";

  if (!canEdit) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageTitle>{t("edit")}</PageTitle>
        <Alert tone="warning">{t("editNotAllowed")}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle sub={u.name}>{t("edit")}</PageTitle>
      <FormError code={error} />
      <Card>
        <form action={updateUniversity} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={id} />
          <div>
            <label className={label} htmlFor="description_en">{t("descriptionEn")}</label>
            <textarea className={input} id="description_en" name="description_en" rows={4} defaultValue={u.description_en ?? ""} />
          </div>
          <div>
            <label className={label} htmlFor="description_ja">{t("descriptionJa")}</label>
            <textarea className={input} id="description_ja" name="description_ja" rows={4} defaultValue={u.description_ja ?? ""} />
          </div>
          <div>
            <label className={label} htmlFor="roster_needs">{t("rosterNeeds")}</label>
            <input className={input} id="roster_needs" name="roster_needs" defaultValue={u.roster_needs ?? ""} />
          </div>
          <div>
            <label className={label} htmlFor="website">{t("website")}</label>
            <input className={input} id="website" name="website" type="url" defaultValue={u.website ?? ""} />
          </div>
          <button className={`${btn} w-full`}>{t("save")}</button>
        </form>
      </Card>
    </div>
  );
}
