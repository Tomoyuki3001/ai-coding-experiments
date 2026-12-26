import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { startConversation } from "@/app/[locale]/messages/actions";
import { FormError } from "@/components/FormError";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge, btnSecondary, Card } from "@/components/ui";
import { requireSession } from "@/lib/session";

export default async function UniversityPage({ params, searchParams }: PageProps<"/[locale]/universities/[id]">) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const { supabase, userId, profile, player } = await requireSession(locale);
  const t = await getTranslations("universities");

  const { data: u } = await supabase.from("universities").select("*").eq("id", id).maybeSingle();
  if (!u) notFound();

  const [{ data: recruiters }, { count: followerCount }] = await Promise.all([
    supabase
      .from("recruiters")
      .select("profile_id, title, verification_status, profiles!recruiters_profile_id_fkey(display_name)")
      .eq("university_id", id),
    supabase.from("university_follows").select("*", { count: "exact", head: true }).eq("university_id", id),
  ]);
  const canMessage = profile.role === "player" && player?.verification_status === "approved";
  const description = locale === "ja" ? u.description_ja ?? u.description_en : u.description_en ?? u.description_ja;

  return (
    <div className="space-y-5">
      <FormError code={error} />
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{locale === "ja" && u.name_ja ? u.name_ja : u.name}</h1>
            <p className="text-sm text-gray-500">{locale === "ja" ? u.name : u.name_ja}</p>
            <p className="mt-2 text-sm text-gray-700">
              <Badge color="blue">{u.division}</Badge> {u.conference} ・ {u.city}, {u.state}
            </p>
            {u.website ? (
              <a href={u.website} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm text-brand underline">{u.website}</a>
            ) : null}
          </div>
          <div className="flex flex-col items-end gap-2">
            <p className="text-sm text-gray-600">{t("followers", { n: followerCount ?? 0 })}</p>
          </div>
        </div>
        {description ? <p className="mt-4 whitespace-pre-wrap text-sm">{description}</p> : null}
        {u.roster_needs ? (
          <p className="mt-4 rounded-md bg-court p-3 text-sm">
            <b>{t("rosterNeeds")}</b> {u.roster_needs}
          </p>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">{t("coaches")}</h2>
        {(recruiters ?? []).length === 0 ? <p className="text-sm text-gray-500">-</p> : null}
        <ul className="divide-y divide-gray-100">
          {(recruiters ?? []).map((r) => (
            <li key={r.profile_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="text-sm">
                <p className="font-medium">{r.profiles?.display_name}</p>
                <p className="text-gray-600">{r.title} <StatusBadge status={r.verification_status} /></p>
              </div>
              {r.profile_id !== userId ? (
                <div className="flex gap-2">
                  {canMessage ? (
                    <form action={startConversation}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="recruiter_id" value={r.profile_id} />
                      <button className={btnSecondary}>{t("message")}</button>
                    </form>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        {canMessage ? <p className="mt-3 text-xs text-gray-500">{t("messageNote")}</p> : null}
      </Card>
    </div>
  );
}
