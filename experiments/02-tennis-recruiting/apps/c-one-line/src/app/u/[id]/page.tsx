import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { startConversation, toggleBlock, toggleWatch } from "@/lib/actions/social";
import { CommittedBadge, VerifiedBadge } from "@/components/cards";
import { ReportForm } from "./report-form";

export default async function UserPage(props: PageProps<"/u/[id]">) {
  const { id } = await props.params;
  const search = await props.searchParams;
  if (!z.guid().safeParse(id).success) notFound();

  const { supabase, profile: me } = await requireViewer();
  const { t } = await getDict();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!profile) notFound();

  const isMe = me.id === id;
  const isPlayer = profile.role === "player";
  const [{ data: player }, { data: recruiter }] = await Promise.all([
    isPlayer
      ? supabase.from("player_profiles").select("*").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    !isPlayer
      ? supabase.from("recruiter_profiles").select("*").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  // 非公開の選手プロフィール
  if (isPlayer && !player) notFound();

  const canMessage = !isMe && me.role !== profile.role;
  const pair = me.role === "player" ? [me.id, id] : [id, me.id];
  const [
    { data: canContact },
    { data: block },
    { data: watched },
    { data: conversation },
    { data: commitment },
    { data: mayMessage },
  ] = await Promise.all([
    canMessage
      ? supabase.rpc("can_contact", { p_player: pair[0], p_recruiter: pair[1], p_initiator: me.id })
      : Promise.resolve({ data: false }),
    supabase.from("blocks").select("blocked_id").eq("blocker_id", me.id).eq("blocked_id", id).maybeSingle(),
    me.role === "recruiter" && isPlayer
      ? supabase.from("watchlist").select("player_id").eq("recruiter_id", me.id).eq("player_id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    canMessage
      ? supabase.from("conversations").select("id").eq("player_id", pair[0]).eq("recruiter_id", pair[1]).maybeSingle()
      : Promise.resolve({ data: null }),
    isPlayer
      ? supabase.from("player_commitments").select("university").eq("player_id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    // 契約による制限（リクルーターが選手を見ているときだけ判定）
    canMessage && me.role === "recruiter"
      ? supabase.rpc("recruiter_may_message", { p_player: pair[0], p_recruiter: pair[1] })
      : Promise.resolve({ data: true }),
  ]);
  // 選手が他大学と契約済みのため、このリクルーターからは送れない
  const blockedByCommitment = Boolean(commitment) && mayMessage !== true;

  const rows: Array<[string, React.ReactNode]> = player
    ? [
        [t.player.gender, player.gender && t.player[player.gender as "male" | "female"]],
        [t.player.gradYear, player.graduation_year],
        [t.player.prefecture, player.prefecture],
        [t.player.school, player.school],
        [t.player.handedness, player.handedness && t.player[player.handedness as "right" | "left"]],
        [t.player.backhand, player.backhand && t.player[player.backhand as "one" | "two"]],
        [t.player.height, player.height_cm],
        [t.player.utr, player.utr],
        [t.player.jta, player.jta_ranking],
        [t.player.itf, player.itf_ranking],
        [t.player.gpa, player.gpa],
        [t.player.english, player.english_test],
        [t.player.major, player.intended_major],
        [t.player.video, player.video_url && (
          <a href={player.video_url} target="_blank" rel="noopener noreferrer nofollow" className="text-court underline break-all">
            {player.video_url}
          </a>
        )],
        [t.player.achievements, player.achievements],
      ]
    : recruiter
      ? [
          [t.recruiter.university, recruiter.university],
          [t.recruiter.division, recruiter.division],
          [t.recruiter.team, recruiter.team && t.recruiter[recruiter.team as "men" | "women" | "both"]],
          [t.recruiter.title, recruiter.title],
          [t.recruiter.state, recruiter.state],
          [t.recruiter.website, recruiter.website && (
            <a href={recruiter.website} target="_blank" rel="noopener noreferrer nofollow" className="text-court underline break-all">
              {recruiter.website}
            </a>
          )],
        ]
      : [];

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_260px]">
      <div className="card space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-court">{t.role[profile.role]}</p>
            <h1 className="text-2xl font-bold">{profile.display_name}</h1>
            {profile.display_name_en && <p className="text-stone-500">{profile.display_name_en}</p>}
          </div>
          {recruiter && <VerifiedBadge verified={recruiter.verified} t={t} />}
          {commitment && <CommittedBadge university={commitment.university} t={t} />}
        </div>
        {commitment && <p className="text-sm text-stone-600">{t.profile.committedNote}</p>}
        {recruiter && !recruiter.verified && <p className="text-sm text-amber-700">{t.recruiter.unverifiedNote}</p>}
        {profile.bio && <p className="whitespace-pre-wrap text-stone-700">{profile.bio}</p>}
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows
            .filter(([, value]) => value != null && value !== "")
            .map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-stone-500">{label}</dt>
                <dd className="whitespace-pre-wrap text-sm">{value}</dd>
              </div>
            ))}
        </dl>
      </div>

      <aside className="space-y-3">
        {isMe ? (
          <Link href="/profile/edit" className="btn w-full">{t.profile.editTitle}</Link>
        ) : (
          <>
            {canMessage &&
              (conversation ? (
                <Link href={`/messages/${conversation.id}`} className="btn w-full">{t.messages.title}</Link>
              ) : canContact ? (
                <form action={startConversation}>
                  <input type="hidden" name="target_id" value={id} />
                  <button className="btn w-full">{t.profile.message}</button>
                </form>
              ) : (
                <p className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
                  {blockedByCommitment ? t.profile.committedOther : t.profile.cannotContact}
                </p>
              ))}
            {conversation && blockedByCommitment && (
              <p className="text-sm text-stone-600">{t.profile.committedOther}</p>
            )}
            {search.error === "contact" && <p className="text-sm text-red-600">{t.profile.cannotContact}</p>}
            {search.error === "committed" && <p className="text-sm text-red-600">{t.profile.committedOther}</p>}
            {me.role === "recruiter" && isPlayer && (
              <form action={toggleWatch}>
                <input type="hidden" name="player_id" value={id} />
                <button className="btn-ghost w-full">{watched ? `★ ${t.profile.unwatch}` : `☆ ${t.profile.watch}`}</button>
              </form>
            )}
            <form action={toggleBlock}>
              <input type="hidden" name="target_id" value={id} />
              <button className="btn-ghost w-full text-red-700">{block ? t.profile.unblock : t.profile.block}</button>
            </form>
            {block && <p className="text-xs text-stone-500">{t.profile.blocked}</p>}
            <ReportForm t={t} targetId={id} />
          </>
        )}
      </aside>
    </div>
  );
}
