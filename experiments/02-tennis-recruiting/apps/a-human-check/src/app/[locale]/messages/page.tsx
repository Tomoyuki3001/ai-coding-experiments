import { getFormatter, getTranslations } from "next-intl/server";
import { FormError } from "@/components/FormError";
import { Alert, btn, Card, input, label, PageTitle } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requireSession } from "@/lib/session";
import { startConversation } from "./actions";
import { paren } from "@/lib/format";

export default async function MessagesPage({ params, searchParams }: PageProps<"/[locale]/messages">) {
  const { locale } = await params;
  const { error } = await searchParams;
  const { supabase, profile, player, userId } = await requireSession(locale, ["player", "recruiter"]);
  const t = await getTranslations("messages");
  const format = await getFormatter();

  const { data: convs } = await supabase
    .from("conversations")
    .select("id, player_id, recruiter_id, last_message_at")
    .order("last_message_at", { ascending: false });
  const otherIds = (convs ?? []).map((c) => (c.player_id === userId ? c.recruiter_id : c.player_id));
  const { data: people } = await supabase.from("profiles").select("id, display_name").in("id", otherIds);
  const names = Object.fromEntries((people ?? []).map((p) => [p.id, p.display_name]));

  // 選手は、リクルーターにいつでも自分から連絡できる
  const { data: recruiters } =
    profile.role === "player"
      ? await supabase
          .from("recruiters")
          .select("profile_id, title, universities(name), profiles!recruiters_profile_id_fkey(display_name)")
      : { data: null };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle sub={t("sub")}>{t("title")}</PageTitle>
      <FormError code={error} />
      {player ? <Alert>{t("guardianVisible")}</Alert> : null}

      {recruiters && player?.verification_status === "approved" ? (
        <Card>
          <form action={startConversation} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <input type="hidden" name="locale" value={locale} />
            <div className="flex-1">
              <label className={label} htmlFor="recruiter_id">{t("contactRecruiter")}</label>
              <select className={input} id="recruiter_id" name="recruiter_id">
                {recruiters.map((r) => (
                  <option key={r.profile_id} value={r.profile_id}>
                    {(r.profiles as { display_name: string } | null)?.display_name} — {(r.universities as { name: string } | null)?.name}
                    {paren(locale, r.title)}
                  </option>
                ))}
              </select>
            </div>
            <button className={btn}>{t("start")}</button>
          </form>
          <p className="mt-2 text-xs text-gray-500">{t("playerCanAlways")}</p>
        </Card>
      ) : null}

      <Card>
        {(convs ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("noConversations")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(convs ?? []).map((c) => {
            const other = c.player_id === userId ? c.recruiter_id : c.player_id;
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="flex items-center justify-between py-3 hover:bg-gray-50">
                  <span className="font-medium">{names[other] ?? "?"}</span>
                  <span className="text-xs text-gray-500">{format.dateTime(new Date(c.last_message_at), { dateStyle: "medium", timeStyle: "short" })}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
