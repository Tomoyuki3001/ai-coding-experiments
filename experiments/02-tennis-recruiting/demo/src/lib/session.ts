import "server-only";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export type Role = Database["public"]["Enums"]["user_role"];
export type VerificationStatus = Database["public"]["Enums"]["verification_status"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Player = Database["public"]["Tables"]["players"]["Row"];
export type Recruiter = Database["public"]["Tables"]["recruiters"]["Row"] & {
  universities: Database["public"]["Tables"]["universities"]["Row"] | null;
};

export type Session = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  player: Player | null;
  recruiter: Recruiter | null;
};

export type SignedInSession = Session & { userId: string; email: string; profile: Profile };

// 1リクエストの中では1回だけ読む
export const getSession = cache(async (): Promise<Session> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, userId: null, email: null, profile: null, player: null, recruiter: null };

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  let player: Player | null = null;
  let recruiter: Recruiter | null = null;
  if (profile?.role === "player") {
    player = (await supabase.from("players").select("*").eq("profile_id", user.id).maybeSingle()).data;
  }
  if (profile?.role === "recruiter") {
    recruiter = (
      await supabase.from("recruiters").select("*, universities(*)").eq("profile_id", user.id).maybeSingle()
    ).data;
  }
  return { supabase, userId: user.id, email: user.email ?? null, profile, player, recruiter };
});

export function homePathFor(role: Role): string {
  switch (role) {
    case "player":
      return "/home";
    case "recruiter":
      return "/search";
    case "guardian":
      return "/guardian";
    case "admin":
      return "/admin/verifications";
  }
}

// ログイン必須。roles を渡すとロールも確認する
export async function requireSession(locale: string, roles?: Role[]): Promise<SignedInSession> {
  const session = await getSession();
  if (!session.userId || !session.profile) {
    return redirect({ href: "/login", locale });
  }
  if (roles && !roles.includes(session.profile.role)) {
    return redirect({ href: homePathFor(session.profile.role), locale });
  }
  return session as SignedInSession;
}
