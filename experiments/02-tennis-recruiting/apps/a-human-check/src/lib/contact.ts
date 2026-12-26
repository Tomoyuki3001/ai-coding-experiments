// 画面表示用の連絡可否。最終的な判定は DB（RLS の can_recruiter_contact）が行う
export type ContactState =
  | { kind: "open" }
  | { kind: "before_open_date"; date: string }
  | { kind: "recruiter_not_verified" }
  | { kind: "other"; reason: string };

export function contactStateFromReason(reason: string | null, openDate: string | null): ContactState {
  if (reason === null) return { kind: "open" };
  if (reason === "before_open_date" && openDate) return { kind: "before_open_date", date: openDate };
  if (reason === "recruiter_not_verified") return { kind: "recruiter_not_verified" };
  return { kind: "other", reason };
}

// 一覧用：行ごとに RPC を呼ばずに、公開ビューの解禁日とリクルーターの認証状態から計算する
export function contactStateForList(verified: boolean, openDate: string | null, today = new Date()): ContactState {
  if (!verified) return { kind: "recruiter_not_verified" };
  if (openDate && new Date(openDate + "T00:00:00") > today) return { kind: "before_open_date", date: openDate };
  return { kind: "open" };
}
