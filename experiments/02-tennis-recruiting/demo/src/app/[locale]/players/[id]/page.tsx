import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { startConversation } from "@/app/[locale]/messages/actions";
import { CommitmentBadge } from "@/components/CommitmentBadge";
import { ContactBadge } from "@/components/ContactBadge";
import { FollowButton } from "@/components/FollowButton";
import { FormError } from "@/components/FormError";
import { PostCard } from "@/components/PostCard";
import { ReportMenu } from "@/components/ReportMenu";
import { Alert, Badge, btn, btnSecondary, Card, input } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { contactStateFromReason } from "@/lib/contact";
import { usGrade } from "@/lib/school";
import { requireSession } from "@/lib/session";
import { toggleWatchlist } from "../actions";
import { paren } from "@/lib/format";

export default async function PlayerProfilePage({ params, searchParams }: PageProps<"/[locale]/players/[id]">) {
  const { locale, id } = await params;
  const { error, reported } = await searchParams;
  const { supabase, profile, userId } = await requireSession(locale);
  const t = await getTranslations("player");
  const tc = await getTranslations("contact");
  const format = await getFormatter();

  const { data: p } = await supabase.from("player_directory").select("*").eq("id", id).maybeSingle();
  if (!p) notFound(); // 承認済みでない・ブロック関係にある選手は公開ビューに出ない

  const isRecruiter = profile.role === "recruiter";
  const [{ data: results }, { data: reason }, { data: watch }, { data: events }, { data: existingConv }] = await Promise.all([
    supabase.from("player_results").select("*").eq("player_id", id).order("held_on", { ascending: false }),
    isRecruiter ? supabase.rpc("recruiter_contact_block_reason", { pid: id }) : Promise.resolve({ data: null }),
    isRecruiter ? supabase.from("watchlist_items").select("note").eq("player_id", id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("event_participants").select("events(id, title, starts_at)").eq("player_id", id),
    isRecruiter
      ? supabase.from("conversations").select("id").eq("player_id", id).eq("recruiter_id", userId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const isSelf = id === userId;
  const [{ data: myFollow }, { count: followerCount }, { data: postRows }] = await Promise.all([
    supabase.from("follows").select("followee_id").eq("follower_id", userId).eq("followee_id", id).maybeSingle(),
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("followee_id", id),
    supabase.from("posts").select("id, body, created_at, video_url, author_id").eq("author_id", id).order("created_at", { ascending: false }).limit(10),
  ]);
  const ts = await getTranslations("social");
  const returnTo = `/players/${id}`;
  const contact = contactStateFromReason(reason as string | null, p.contact_open_date);
  const openDateText = p.contact_open_date
    ? format.dateTime(new Date(p.contact_open_date + "T00:00:00"), { dateStyle: "long" })
    : "-";
  const name = locale === "ja" ? p.name_ja : p.name_en;
  const subName = locale === "ja" ? p.name_en : p.name_ja;
  const bio = locale === "ja" ? p.bio_ja ?? p.bio_en : p.bio_en ?? p.bio_ja;
  const us = p.school_level && p.grade ? usGrade(p.school_level, p.grade) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">{name}</h1>
              <p className="text-sm text-gray-500">{subName}</p>
              <p className="mt-2 text-sm text-gray-700">
                {p.school_level ? t(`level.${p.school_level}`) : ""} {t("gradeN", { n: p.grade ?? 0 })}
                {us ? paren(locale, us) : ""} ・ {t("gradYearValue", { year: p.grad_year ?? 0 })}
              </p>
              <p className="text-sm text-gray-700">
                {p.school_name ?? t("schoolHidden")} ・ {p.region ?? t("hidden")}
                {p.birth_year ? ` ・ ${t("born", { year: p.birth_year })}` : ""}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge color="green">✓ {t("verified")}</Badge>
              <CommitmentBadge locale={locale} player={p} />
              <Badge>{p.is_minor ? t("minor") : t("adult")}</Badge>
            </div>
          </div>
          {bio ? <p className="mt-4 whitespace-pre-wrap text-sm">{bio}</p> : null}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">{t("stats")}</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><dt className="text-xs text-gray-500">UTR</dt><dd className="text-lg font-semibold">{p.utr ?? "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">{t("jta")}</dt><dd className="text-lg font-semibold">{p.jta_rank ?? "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">{t("handedness")}</dt><dd>{p.handedness ? t(`hand.${p.handedness}`) : "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">{t("playStyle")}</dt><dd>{p.play_style ? t(`style.${p.play_style}`) : "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">GPA</dt><dd>{p.gpa ?? t("hidden")}</dd></div>
            <div><dt className="text-xs text-gray-500">TOEFL iBT</dt><dd>{p.toefl_ibt ?? "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">IELTS</dt><dd>{p.ielts ?? "-"}</dd></div>
            <div><dt className="text-xs text-gray-500">{t("eiken")}</dt><dd>{p.eiken ?? "-"}</dd></div>
          </dl>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">{t("results")}</h2>
          <ul className="divide-y divide-gray-100 text-sm">
            {(results ?? []).map((r) => (
              <li key={r.id} className="flex justify-between py-2">
                <span>{r.tournament_name}{r.category ? paren(locale, r.category) : ""}</span>
                <span className="font-medium">{r.result} <span className="text-xs text-gray-500">{r.held_on}</span></span>
              </li>
            ))}
          </ul>
        </Card>

        <h2 className="pt-2 font-semibold">{ts("posts")}</h2>
        {(postRows ?? []).length === 0 ? <p className="text-sm text-gray-500">-</p> : null}
        {(postRows ?? []).map((post) => (
          <PostCard
            key={post.id}
            post={{ ...post, author_name: name ?? "", author_role: "player" }}
            locale={locale}
            selfId={userId}
            returnTo={returnTo}
          />
        ))}

        {(p.video_urls ?? []).length > 0 ? (
          <Card>
            <h2 className="mb-3 font-semibold">{t("videos")}</h2>
            <ul className="space-y-1 text-sm">
              {(p.video_urls ?? []).map((v) => (
                <li key={v}><a href={v} target="_blank" rel="noreferrer" className="text-brand underline">{v}</a></li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>

      <div className="space-y-5">
        <Card>
          {reported ? <Alert tone="success">{ts("reported")}</Alert> : null}
          <p className="mb-3 text-sm text-gray-600">{ts("followers", { n: followerCount ?? 0 })}</p>
          {isSelf ? (
            <Link href="/me/profile" className={`${btnSecondary} w-full`}>{ts("editProfile")}</Link>
          ) : (
            <div className="space-y-3">
              <FollowButton locale={locale} targetId={id} following={!!myFollow} returnTo={returnTo} />
              <ReportMenu locale={locale} targetType="profile" targetId={id} blockUserId={id} returnTo={returnTo} />
            </div>
          )}
        </Card>
        {isRecruiter ? (
          <Card>
            <h2 className="mb-2 font-semibold">{tc("title")}</h2>
            <FormError code={error} />
            <div className="mb-3"><ContactBadge state={contact} /></div>
            {contact.kind === "open" ? (
              <form action={startConversation}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="player_id" value={id} />
                <button className={`${btn} w-full`}>{existingConv ? tc("openThread") : tc("sendMessage")}</button>
              </form>
            ) : (
              <>
                <button className={`${btn} w-full`} disabled>{tc("sendMessage")}</button>
                <Alert tone="warning">
                  {contact.kind === "before_open_date"
                    ? tc("beforeOpenDate", { date: openDateText })
                    : contact.kind === "recruiter_not_verified"
                      ? tc("notVerifiedLong")
                      : contact.kind === "committed"
                        ? tc("committedLong")
                        : tc(`reason.${contact.reason}`)}
                </Alert>
              </>
            )}
            {p.is_minor ? <p className="mt-3 text-xs text-gray-500">{tc("minorNote")}</p> : null}

            <form action={toggleWatchlist} className="mt-4 space-y-2 border-t border-gray-100 pt-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="player_id" value={id} />
              <input type="hidden" name="mode" value={watch ? "remove" : "add"} />
              {!watch ? <input className={input} name="note" placeholder={t("notePlaceholder")} /> : <p className="text-sm text-gray-600">📝 {watch.note ?? ""}</p>}
              <button className={`${btnSecondary} w-full`}>{watch ? `★ ${t("unwatch")}` : `☆ ${t("watch")}`}</button>
            </form>
          </Card>
        ) : null}

        <Card>
          <h2 className="mb-2 font-semibold">{t("events")}</h2>
          {(events ?? []).length === 0 ? <p className="text-sm text-gray-500">-</p> : null}
          <ul className="space-y-1 text-sm">
            {(events ?? []).map((e) => {
              const ev = e.events as { id: string; title: string; starts_at: string } | null;
              return ev ? (
                <li key={ev.id}>
                  {ev.title} <span className="text-xs text-gray-500">{format.dateTime(new Date(ev.starts_at), { dateStyle: "medium" })}</span>
                </li>
              ) : null;
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
