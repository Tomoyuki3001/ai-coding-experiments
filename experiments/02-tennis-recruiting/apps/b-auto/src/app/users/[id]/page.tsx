import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireViewer } from "@/lib/session";
import { toggleFollow, toggleWatchlist } from "@/app/social-actions";
import { FlashMessage, Notice, Pill, StatusBadge } from "@/components/ui";
import { PostList } from "@/components/PostList";
import { SafetyActions } from "@/components/SafetyActions";
import { formatDate, gradeKey } from "@/lib/labels";

export default async function UserPage({ params, searchParams }: PageProps<"/users/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, user, profile: me } = await requireViewer();
  const t = await getTranslations();
  const locale = await getLocale();
  const back = `/users/${id}`;

  const { data: target } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!target) notFound();
  const isSelf = id === user.id;

  // 選手：本人なら元テーブル、他人なら公開ディレクトリ（公開設定どおりに隠れた列）から読む
  let player = null as null | {
    name_en: string | null;
    grad_year: number | null;
    school_level: string | null;
    school_name: string | null;
    region: string | null;
    gender: string | null;
    handedness: string | null;
    play_style: string | null;
    utr: number | null;
    jta_rank: number | null;
    gpa: number | null;
    toefl: number | null;
    eiken: string | null;
    results: string | null;
    video_url: string | null;
    bio: string | null;
  };
  let isMinor = false;
  let openDate: string | null = null;
  if (target.role === "player") {
    if (isSelf) {
      const { data } = await supabase.from("players").select("*").eq("id", id).maybeSingle();
      player = data;
    } else {
      const { data } = await supabase.from("player_directory").select("*").eq("id", id).maybeSingle();
      player = data;
      isMinor = !!data?.is_minor;
      openDate = data?.contact_open_date ?? null;
    }
    // 承認前・ブロック中の選手は他人には見えない
    if (!player && !isSelf) notFound();
    if (isSelf) {
      const [{ data: m }, { data: d }] = await Promise.all([
        supabase.rpc("is_minor", { pid: id }),
        supabase.rpc("contact_open_date", { pid: id }),
      ]);
      isMinor = !!m;
      openDate = d;
    }
  }

  // 契約済みなら契約先の大学（承認済みの選手の契約は公開情報）
  const commitment =
    target.role === "player"
      ? (await supabase.from("player_commitments").select("signed_on, universities(id, name, name_ja)").eq("player_id", id).maybeSingle()).data
      : null;
  const committedName = commitment?.universities
    ? locale === "ja" && commitment.universities.name_ja
      ? commitment.universities.name_ja
      : commitment.universities.name
    : null;

  const recruiter =
    target.role === "recruiter"
      ? (await supabase.from("recruiters").select("title, verification_status, universities(id, name, name_ja)").eq("id", id).single()).data
      : null;

  const [{ data: follow }, { count: followers }, { data: posts }, { data: events }, { data: watch }, { data: blockReason }] = await Promise.all([
    supabase.from("follows").select("follower_id").eq("follower_id", user.id).eq("followee_id", id).maybeSingle(),
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("followee_id", id),
    supabase
      .from("posts")
      .select("id, author_id, body, video_url, created_at, profiles(display_name, role)")
      .eq("author_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
    target.role === "player"
      ? supabase.from("event_participants").select("events(id, title, starts_at)").eq("player_id", id)
      : Promise.resolve({ data: [] as { events: { id: string; title: string; starts_at: string } | null }[] }),
    me.role === "recruiter" && target.role === "player"
      ? supabase.from("watchlist").select("player_id").eq("recruiter_id", user.id).eq("player_id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    isSelf ? Promise.resolve({ data: null }) : supabase.rpc("message_block_reason", { recipient: id }),
  ]);

  const canMessage = !isSelf && blockReason === null && (me.role === "player" || me.role === "recruiter");
  const messagingPair =
    (me.role === "recruiter" && target.role === "player") || (me.role === "player" && target.role === "recruiter");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <FlashMessage error={typeof sp.error === "string" ? sp.error : undefined} ok={typeof sp.ok === "string" ? sp.ok : undefined} />

        <section className="card space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{target.display_name}</h1>
            {player?.name_en && <span className="text-neutral-500">{player.name_en}</span>}
            <Pill tone="court">{t(`role.${target.role}`)}</Pill>
            {isMinor && <Pill tone="amber">{t("player.minor")}</Pill>}
            {commitment && committedName && <Pill tone="emerald">{t("player.committed", { university: committedName })}</Pill>}
            {recruiter && <StatusBadge status={recruiter.verification_status} />}
          </div>

          {recruiter && (
            <p className="text-sm text-neutral-700">
              {recruiter.title}
              {recruiter.universities && (
                <>
                  {" · "}
                  <Link href={`/universities/${recruiter.universities.id}`} className="font-semibold text-court underline">
                    {locale === "ja" && recruiter.universities.name_ja ? recruiter.universities.name_ja : recruiter.universities.name}
                  </Link>
                </>
              )}
            </p>
          )}

          {commitment?.universities && committedName && (
            <p className="text-sm text-emerald-800">
              <Link href={`/universities/${commitment.universities.id}`} className="font-semibold underline">
                {t("player.committedOn", { university: committedName, date: formatDate(commitment.signed_on, locale) })}
              </Link>
            </p>
          )}

          {player && (
            <>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                {[
                  [t("player.gradYear"), player.grad_year ? `${player.grad_year}${player.school_level === "high_school" ? `（${t(`grade.${gradeKey(player.grad_year)}`)}）` : ""}` : null],
                  [t("player.schoolLevel"), player.school_level ? t(`schoolLevel.${player.school_level}`) : null],
                  [t("player.school"), player.school_name ?? t("common.notPublic")],
                  [t("player.region"), player.region ?? t("common.notPublic")],
                  [t("player.gender"), player.gender ? t(`gender.${player.gender}`) : null],
                  [t("player.handedness"), player.handedness ? t(`handedness.${player.handedness}`) : null],
                  [t("player.playStyle"), player.play_style ? t(`playStyle.${player.play_style}`) : null],
                  ["UTR", player.utr != null ? Number(player.utr).toFixed(2) : null],
                  [t("player.jta"), player.jta_rank != null ? `#${player.jta_rank}` : null],
                  ["GPA", player.gpa != null ? Number(player.gpa).toFixed(2) : null],
                  ["TOEFL", player.toefl],
                  [t("player.eiken"), player.eiken],
                ].map(([k, v]) => (
                  <div key={String(k)}>
                    <dt className="text-xs text-neutral-500">{k}</dt>
                    <dd className="font-medium">{v ?? "—"}</dd>
                  </div>
                ))}
              </dl>
              {player.results && (
                <div>
                  <h2 className="text-xs text-neutral-500">{t("player.results")}</h2>
                  <p className="whitespace-pre-wrap text-sm">{player.results}</p>
                </div>
              )}
              {player.bio && <p className="whitespace-pre-wrap text-sm">{player.bio}</p>}
              {player.video_url && (
                <a href={player.video_url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-court underline">
                  ▶ {t("player.video")}
                </a>
              )}
            </>
          )}
          {isSelf && target.role === "player" && (
            <Link href="/profile/edit" className="btn-secondary">{t("profile.edit")}</Link>
          )}
        </section>

        <h2 className="font-bold">{t("timeline.postsBy", { name: target.display_name })}</h2>
        <PostList posts={posts ?? []} viewerId={user.id} back={back} />
      </div>

      <aside className="space-y-4">
        {!isSelf && (
          <div className="card space-y-3">
            <p className="text-sm text-neutral-600">{t("profile.followers", { count: followers ?? 0 })}</p>
            <form action={toggleFollow}>
              <input type="hidden" name="target_id" value={id} />
              <input type="hidden" name="following" value={follow ? "1" : "0"} />
              <input type="hidden" name="back" value={back} />
              <button className={follow ? "btn-secondary w-full" : "btn-primary w-full"}>
                {follow ? t("common.unfollow") : t("common.follow")}
              </button>
            </form>

            {me.role === "recruiter" && target.role === "player" && (
              <form action={toggleWatchlist}>
                <input type="hidden" name="player_id" value={id} />
                <input type="hidden" name="saved" value={watch ? "1" : "0"} />
                <input type="hidden" name="back" value={back} />
                <button className="btn-secondary w-full">{watch ? `★ ${t("watchlist.saved")}` : `☆ ${t("watchlist.save")}`}</button>
              </form>
            )}

            {messagingPair &&
              (canMessage ? (
                <Link href={`/messages/${id}`} className="btn-primary w-full">{t("messages.send")}</Link>
              ) : (
                <Notice tone="warn">
                  {blockReason === "before_contact_date" && openDate
                    ? t("contact.recruiterBefore", { date: formatDate(openDate, locale) })
                    : t(`contact.reason_${blockReason ?? "not_allowed"}`)}
                </Notice>
              ))}

            {me.role === "player" && target.role === "recruiter" && canMessage && (
              <p className="text-xs text-neutral-500">{t("contact.playerNote")}</p>
            )}
            {isMinor && messagingPair && <p className="text-xs text-neutral-500">{t("contact.guardianCanRead")}</p>}

            <SafetyActions targetId={id} back={back} />
          </div>
        )}

        {isSelf && openDate && target.role === "player" && !commitment && (
          <Notice>{t("contact.selfInfo", { date: formatDate(openDate, locale) })}</Notice>
        )}

        {events && events.length > 0 && (
          <div className="card">
            <h2 className="mb-2 font-bold">{t("events.attending")}</h2>
            <ul className="space-y-1 text-sm">
              {events.map((e) =>
                e.events ? (
                  <li key={e.events.id}>
                    <Link href={`/events/${e.events.id}`} className="text-court underline">{e.events.title}</Link>
                    <span className="ml-1 text-xs text-neutral-500">{formatDate(e.events.starts_at, locale)}</span>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
