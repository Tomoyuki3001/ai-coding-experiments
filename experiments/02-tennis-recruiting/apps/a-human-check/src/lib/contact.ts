// 画面表示用の連絡可否。最終的な判定は DB（RLS の can_recruiter_contact）が行う
export type ContactState =
  | { kind: "open" }
  | { kind: "before_open_date"; date: string }
  | { kind: "recruiter_not_verified" }
  | { kind: "committed" }
  | { kind: "other"; reason: string };

export function contactStateFromReason(reason: string | null, openDate: string | null): ContactState {
  if (reason === null) return { kind: "open" };
  if (reason === "before_open_date" && openDate) return { kind: "before_open_date", date: openDate };
  if (reason === "recruiter_not_verified") return { kind: "recruiter_not_verified" };
  if (reason === "committed") return { kind: "committed" };
  return { kind: "other", reason };
}

export type ListViewer = { verified: boolean; universityId: string | null };
export type ListPlayer = { contact_open_date: string | null; committed_university_id: string | null };

// 一覧用：行ごとに RPC を呼ばずに、公開ビューの値とリクルーターの状態から計算する
// 判定の順番は DB の recruiter_contact_block_reason と同じ
export function contactStateForList(viewer: ListViewer, player: ListPlayer, today = new Date()): ContactState {
  if (!viewer.verified) return { kind: "recruiter_not_verified" };
  if (player.committed_university_id && player.committed_university_id !== viewer.universityId) return { kind: "committed" };
  if (player.contact_open_date && new Date(player.contact_open_date + "T00:00:00") > today) {
    return { kind: "before_open_date", date: player.contact_open_date };
  }
  return { kind: "open" };
}
