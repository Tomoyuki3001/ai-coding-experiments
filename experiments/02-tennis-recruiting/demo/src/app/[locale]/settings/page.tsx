import { getFormatter, getTranslations } from "next-intl/server";
import { toggleBlock, updateLocalePreference } from "@/app/[locale]/social-actions";
import { FormError } from "@/components/FormError";
import { Alert, Badge, btn, btnSecondary, Card, input, label, PageTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";

export default async function SettingsPage({ params, searchParams }: PageProps<"/[locale]/settings">) {
  const { locale } = await params;
  const { error, done, blocked } = await searchParams;
  const { supabase, userId, profile } = await requireSession(locale);
  const t = await getTranslations("settings");
  const format = await getFormatter();

  const { data: blocks } = await supabase.from("blocks").select("blocked_id, created_at").eq("blocker_id", userId);
  const { data: blockedProfiles } = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", (blocks ?? []).map((b) => b.blocked_id));
  const names = new Map((blockedProfiles ?? []).map((p) => [p.id, p.display_name]));

  const { data: guardians } =
    profile.role === "player"
      ? await supabase.from("guardian_links").select("guardian_id, linked_at").eq("player_id", userId).is("released_at", null)
      : { data: null };
  const { data: guardianNames } = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", (guardians ?? []).map((g) => g.guardian_id));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle>{t("title")}</PageTitle>
      <FormError code={error} />
      {done ? <Alert tone="success">{t("saved")}</Alert> : null}
      {blocked ? <Alert tone="success">{t("blockedDone")}</Alert> : null}

      <Card>
        <h2 className="font-semibold">{t("language")}</h2>
        <p className="mb-3 mt-1 text-sm text-gray-600">{t("languageBody")}</p>
        <form action={updateLocalePreference} className="flex items-end gap-3">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="pref_locale">{t("language")}</label>
            <select className={input} id="pref_locale" name="pref_locale" defaultValue={profile.locale}>
              <option value="ja">日本語</option>
              <option value="en">English</option>
            </select>
          </div>
          <button className={btn}>{t("save")}</button>
        </form>
      </Card>

      {guardians ? (
        <Card>
          <h2 className="font-semibold">{t("guardian")}</h2>
          {guardians.length === 0 ? (
            <p className="mt-2 text-sm text-gray-600">{t("noGuardian")}</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {guardians.map((g) => (
                <li key={g.guardian_id}>
                  <Badge color="green">{t("linked")}</Badge> {(guardianNames ?? []).find((n) => n.id === g.guardian_id)?.display_name}
                  <span className="ml-2 text-xs text-gray-500">{format.dateTime(new Date(g.linked_at), { dateStyle: "medium" })}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 rounded bg-gray-50 p-3 text-xs text-gray-600">{t("guardianNotice")}</p>
          <p className="mt-2 text-xs text-gray-500">
            <Badge>{t("designOnly")}</Badge> {t("unlinkAt18")}
          </p>
        </Card>
      ) : null}

      <Card>
        <h2 className="font-semibold">{t("blocks")}</h2>
        <p className="mb-3 mt-1 text-sm text-gray-600">{t("blocksBody")}</p>
        {(blocks ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("noBlocks")}</p> : null}
        <ul className="divide-y divide-gray-100">
          {(blocks ?? []).map((b) => (
            <li key={b.blocked_id} className="flex items-center justify-between py-2 text-sm">
              <span>{names.get(b.blocked_id) ?? "?"}</span>
              <form action={toggleBlock}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="target_id" value={b.blocked_id} />
                <input type="hidden" name="mode" value="unblock" />
                <input type="hidden" name="return_to" value="/settings" />
                <button className={btnSecondary}>{t("unblock")}</button>
              </form>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
