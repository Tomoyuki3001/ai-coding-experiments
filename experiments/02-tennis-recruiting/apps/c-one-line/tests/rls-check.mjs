// RLS（行レベルセキュリティ）の動作確認スクリプト
// ローカル Supabase にシードデータが入った状態で `npm run test:rls` を実行する。
// シードのテストユーザー（パスワード password123）でログインし、
// 「やってはいけない操作」が拒否されることを確認する。
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const P1 = "11111111-1111-1111-1111-111111111111"; // 山田（未確認コーチからの連絡を拒否）
const P2 = "11111111-1111-1111-1111-111111111112"; // 佐藤（未確認コーチからの連絡を許可）
const P3 = "11111111-1111-1111-1111-111111111113"; // 鈴木（C2 の大学と契約済み）
const C1 = "22222222-2222-2222-2222-222222222221"; // 確認済みコーチ（P3 の契約先とは別の大学）
const C2 = "22222222-2222-2222-2222-222222222222"; // 確認済みコーチ
const C3 = "22222222-2222-2222-2222-222222222223"; // 未確認コーチ
const CONV = "33333333-3333-3333-3333-333333333331"; // P1 × C2
const CONV_P3_C1 = "33333333-3333-3333-3333-333333333332"; // P3 × C1（契約前からの会話）

async function as(email) {
  const sb = createClient(URL, KEY, { auth: { persistSession: false } });
  const { error } = await sb.auth.signInWithPassword({ email, password: "password123" });
  if (error) throw new Error(`${email}: ${error.message}`);
  return sb;
}

let failed = 0;
function check(name, ok) {
  console.log(`${ok ? "✓" : "✗"} ${name}`);
  if (!ok) failed++;
}

const anon = createClient(URL, KEY, { auth: { persistSession: false } });
const p1 = await as("player1@example.com");
const p3 = await as("player3@example.com");
const c3 = await as("coach3@example.com");
const c1 = await as("coach1@example.com");
const c2 = await as("coach2@example.com");

{
  const { data } = await anon.from("profiles").select("id");
  check("未ログインではプロフィールを読めない", !data || data.length === 0);
}
{
  const { error } = await c3.from("recruiter_profiles").update({ verified: true }).eq("id", C3);
  const { data } = await c3.from("recruiter_profiles").select("verified").eq("id", C3).single();
  check("リクルーターは自分を「確認済み」にできない", Boolean(error) && data.verified === false);
}
{
  const { error } = await c3.from("conversations").insert({ player_id: P1, recruiter_id: C3, created_by: C3 });
  check("未確認コーチは、許可していない選手に連絡できない", Boolean(error));
}
{
  const { data, error } = await c3
    .from("conversations")
    .insert({ player_id: P2, recruiter_id: C3, created_by: C3 })
    .select("id")
    .single();
  // 2 回目以降の実行では、すでに会話があるため一意制約違反（23505）になる。それも「作成が許可された」とみなす
  check("未確認コーチでも、許可している選手には連絡できる", (!error && Boolean(data)) || error?.code === "23505");
}
{
  const { data } = await p3.from("messages").select("id").eq("conversation_id", CONV);
  check("会話の参加者以外はメッセージを読めない", (data ?? []).length === 0);
}
{
  const { error } = await p3.from("messages").insert({ conversation_id: CONV, sender_id: (await p3.auth.getUser()).data.user.id, body: "x", source_lang: "en" });
  check("会話の参加者以外はメッセージを送れない", Boolean(error));
}
{
  const { error } = await p1.from("conversations").insert({ player_id: P1, recruiter_id: C3, created_by: C2 });
  check("他人になりすまして会話を作れない", Boolean(error));
}
{
  const { data } = await p1.from("mail_outbox").select("to_user_id");
  check("メール（モック）は自分宛てしか見えない", (data ?? []).every((m) => m.to_user_id === P1));
}
{
  const { data } = await p1.rpc("is_blocked_between", { a: C2, b: C3 });
  check("他人同士のブロック関係は RPC で探れない", data === false);
}
{
  const { error } = await p1.from("reports").select("id");
  check("通報内容はユーザーから読めない", Boolean(error));
}

// ---------- 大学との正式契約 ----------
{
  const { data } = await c1.from("player_commitments").select("university").eq("player_id", P3).maybeSingle();
  check("契約情報はほかのユーザーからも見える", data?.university === "Midwest State College (fictional)");
}
{
  const { error } = await p3.from("player_commitments").delete().eq("player_id", P3);
  const { data } = await p3.from("player_commitments").select("player_id").eq("player_id", P3);
  const { error: insErr } = await c2.from("player_commitments").insert({ player_id: P1, university: "x" });
  check("契約情報は本人・リクルーターが書き換えられない", (Boolean(error) || (data ?? []).length === 1) && Boolean(insErr));
}
{
  const { error } = await c1.from("messages").insert({ conversation_id: CONV_P3_C1, sender_id: C1, body: "x", source_lang: "en" });
  check("契約先以外のリクルーターは、既存の会話でも送信できない", Boolean(error));
}
{
  const { error } = await p3.from("messages").insert({ conversation_id: CONV_P3_C1, sender_id: P3, body: "rls-check", source_lang: "en" });
  check("契約済みの選手からは、契約先以外のリクルーターにも送信できる", !error);
}
{
  const { data } = await c1.rpc("can_contact", { p_player: P3, p_recruiter: C1, p_initiator: C1 });
  check("契約先以外の確認済みリクルーターは、新しい会話を始められない", data === false);
}
{
  // 2 回目以降はすでに会話があるので、作成が許可されたかは can_contact で確認し、送信も試す
  const { data: allowed } = await c2.rpc("can_contact", { p_player: P3, p_recruiter: C2, p_initiator: C2 });
  let { data: conv } = await c2.from("conversations").select("id").eq("player_id", P3).eq("recruiter_id", C2).maybeSingle();
  if (!conv) ({ data: conv } = await c2.from("conversations").insert({ player_id: P3, recruiter_id: C2, created_by: C2 }).select("id").single());
  const { error } = conv
    ? await c2.from("messages").insert({ conversation_id: conv.id, sender_id: C2, body: "rls-check", source_lang: "en" })
    : { error: true };
  check("契約先の大学のリクルーターは、これまでどおり連絡・送信できる", allowed === true && !error);
}
{
  const { data } = await p1.rpc("recruiter_may_message", { p_player: P3, p_recruiter: C1 });
  check("他人同士の連絡可否は RPC で探れない", data === false);
}
{
  const { error } = await c3.from("recruiter_profiles").update({ university: "Midwest State College (fictional)" }).eq("id", C3);
  const { data } = await c3.rpc("can_contact", { p_player: P3, p_recruiter: C3, p_initiator: C3 });
  await c3.from("recruiter_profiles").update({ university: "Sunbelt Community College (fictional)" }).eq("id", C3);
  check("未確認リクルーターは大学名を契約先に書き換えても連絡できない", !error && data === false);
}

console.log(failed ? `\n${failed} 件失敗` : "\nすべて成功");
process.exit(failed ? 1 : 0);
