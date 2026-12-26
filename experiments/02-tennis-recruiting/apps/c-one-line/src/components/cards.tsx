import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import type { Database } from "@/lib/database.types";

type PlayerRow = Database["public"]["Tables"]["player_profiles"]["Row"];
type RecruiterRow = Database["public"]["Tables"]["recruiter_profiles"]["Row"];
type ProfileLite = { display_name: string; display_name_en: string | null; bio?: string | null };

export function VerifiedBadge({ verified, t }: { verified: boolean; t: Dict }) {
  return verified ? (
    <span className="badge bg-court/10 text-court">✓ {t.recruiter.verified}</span>
  ) : (
    <span className="badge bg-amber-100 text-amber-800">{t.recruiter.unverified}</span>
  );
}

/** 大学と正式に契約した選手に付ける「契約済み（大学名）」バッジ */
export function CommittedBadge({ university, t }: { university: string; t: Dict }) {
  return <span className="badge bg-court text-white">✓ {t.profile.committedTo.replace("{university}", university)}</span>;
}

type Commitment = { university: string } | null | undefined;

export function PlayerCard({
  player,
  profile,
  commitment,
  t,
}: {
  player: PlayerRow;
  profile: ProfileLite;
  commitment?: Commitment;
  t: Dict;
}) {
  const facts = [
    player.gender && t.player[player.gender as "male" | "female"],
    player.graduation_year && `${t.player.gradYear}: ${player.graduation_year}`,
    player.prefecture,
  ].filter(Boolean);
  return (
    <Link href={`/u/${player.id}`} className="card block transition hover:border-court">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{profile.display_name}</p>
          {profile.display_name_en && <p className="text-xs text-stone-500">{profile.display_name_en}</p>}
        </div>
        {player.utr != null && (
          <span className="rounded-lg bg-ball px-2 py-1 text-sm font-bold text-court-dark">UTR {player.utr}</span>
        )}
      </div>
      {commitment && (
        <p className="mt-2">
          <CommittedBadge university={commitment.university} t={t} />
        </p>
      )}
      <p className="mt-2 text-sm text-stone-600">{facts.join(" ・ ")}</p>
      {player.achievements && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{player.achievements}</p>}
    </Link>
  );
}

export function RecruiterCard({ recruiter, profile, t }: { recruiter: RecruiterRow; profile: ProfileLite; t: Dict }) {
  return (
    <Link href={`/u/${recruiter.id}`} className="card block transition hover:border-court">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{profile.display_name}</p>
          <p className="text-sm text-stone-600">{[recruiter.title, recruiter.university].filter(Boolean).join(" / ")}</p>
        </div>
        <VerifiedBadge verified={recruiter.verified} t={t} />
      </div>
      <p className="mt-2 text-sm text-stone-500">
        {[recruiter.division, recruiter.team && t.recruiter[recruiter.team as "men" | "women" | "both"], recruiter.state]
          .filter(Boolean)
          .join(" ・ ")}
      </p>
    </Link>
  );
}

export function timeAgo(iso: string, locale: "ja" | "en") {
  return new Date(iso).toLocaleString(locale === "ja" ? "ja-JP" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: locale === "ja" ? "Asia/Tokyo" : "America/New_York",
  });
}
