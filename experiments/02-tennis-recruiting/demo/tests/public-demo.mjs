// 公開デモの守りを、来た人と同じ入口（API）から確かめる。
//   ローカル：node tests/public-demo.mjs
//   公開先  ：NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を指定して実行
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
const client = () => createClient(url, key, { auth: { persistSession: false } });
const accounts = {
  coach: "coach.miller@pcu.example",
  unverified: "d.kim@cascade.example",
  adult: "player04@demo.example",
  minor: "player16@demo.example",
  guardian: "guardian16@demo.example",
};
const password = "password123";
const id = {
  coach: "20000000-0000-0000-0000-000000000001",
  otherCoach: "20000000-0000-0000-0000-000000000002",
  unverified: "20000000-0000-0000-0000-000000000004",
  adult: "30000000-0000-0000-0000-000000000004",
  minor: "30000000-0000-0000-0000-000000000016",
  openConv: "70000000-0000-0000-0000-000000000001",
  minorConv: "70000000-0000-0000-0000-000000000002",
};
const zero = "00000000-0000-0000-0000-000000000000";
let ok = 0;
const failed = [];
const check = (name, pass, detail = "") => {
  if (pass) ok++;
  else failed.push(`${name} ${detail}`);
};
const denied = (name, { error }) => check(name, error?.code === "42501", `→ ${error ? `${error.code} ${error.message}` : "通ってしまった"}`);

const signIn = async (email) => {
  const c = client();
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`${email}: ${error.message}`);
  return c;
};
const as = Object.fromEntries(await Promise.all(Object.entries(accounts).map(async ([k, e]) => [k, await signIn(e)])));
const everyone = { ...as, anon: client() };

// ---------- 表への書き込み ----------
const tables = {
  app_settings: ["key", "value"], profiles: ["id", "display_name"], universities: ["id", "description_en"], players: ["profile_id", "bio_en"],
  player_results: ["id", "result"], recruiters: ["profile_id", "title"], identity_documents: ["id", "storage_path"],
  guardian_invitations: ["id", "guardian_email"], guardian_links: ["player_id", "guardian_id"], mock_emails: ["id", "body"], posts: ["id", "body"],
  follows: ["follower_id", "followee_id"], university_follows: ["player_id", "university_id"], events: ["id", "title"],
  event_participants: ["event_id", "player_id"], event_saved_players: ["event_id", "player_id"], blocks: ["blocker_id", "blocked_id"],
  reports: ["id", "reason"], demo_phrases: ["body", "translated_body"], conversations: ["id", "created_at"], messages: ["id", "translated_body"],
  watchlist_items: ["player_id", "note"],
};
await Promise.all(
  Object.entries(everyone).map(async ([who, c]) => {
    for (const [table, [pk, col]] of Object.entries(tables)) {
      const v = pk === "key" || pk === "body" ? "x" : zero;
      denied(`${who} insert ${table}`, await c.from(table).insert({ [pk]: v, [col]: "x" }));
      denied(`${who} update ${table}`, await c.from(table).update({ [col]: "x" }).eq(pk, v));
      if (table !== "watchlist_items" || who === "anon") denied(`${who} delete ${table}`, await c.from(table).delete().eq(pk, v));
    }
    for (const [fn, args] of [
      ["submit_identity_document", { path: "x" }], ["invite_guardian", { email: "a@example.com", app_url: "x" }],
      ["get_guardian_invitation", { invite_token: "x" }], ["admin_review_player", { pid: id.minor, approve: false }],
      ["admin_review_recruiter", { rid: id.unverified, approve: true }],
      ["admin_set_commitment", { pid: id.adult, university: zero, signed_on: "2026-01-01" }], ["admin_clear_commitment", { pid: id.adult }],
      ["dev_list_mock_emails", {}],
    ]) denied(`${who} rpc ${fn}`, await c.rpc(fn, args));
    const up = await c.storage.from("identity-documents").upload(`${id[who] ?? zero}/x.png`, new Blob(["x"], { type: "image/png" }));
    check(`${who} upload`, !!up.error, "→ 置けてしまった");
  }),
);

// ---------- 共有アカウントと新規登録 ----------
const other = await signIn(accounts.coach); // 変更を試す専用のログイン
for (const [name, patch] of Object.entries({
  password: { password: "changed-by-visitor-1" }, email: { email: "visitor@example.com" }, data: { data: { note: "free text" } },
})) check(`アカウントの変更 ${name}`, !!(await other.auth.updateUser(patch)).error, "→ 変えられてしまった");
check("変更の後もログインできる", !!(await signIn(accounts.coach)));
check("新規登録", !!(await client().auth.signUp({ email: "visitor@example.com", password: "visitor-pass-1", options: { data: { role: "player" } } })).error);
const settings = await (await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })).json();
check("認証の設定でも新規登録が無効", settings.disable_signup === true, "→ Supabase の管理画面で新規登録を無効にする");
check("匿名ログイン", !!(await client().auth.signInAnonymously()).error);
for (const email of ["admin@demo.example", "player05@demo.example", "j.carter@glsu.example"])
  check(`公開していないアカウント ${email}`, !!(await client().auth.signInWithPassword({ email, password })).error);

// ---------- メッセージ ----------
const send = (c, conversation_id, body, extra = {}) => c.from("messages").insert({ conversation_id, body, ...extra });
const phrases = async (c, role) => (await c.from("demo_phrases").select("*").eq("sender_role", role).order("sort")).data;
const [en] = await phrases(as.coach, "recruiter");
const [ja] = await phrases(as.adult, "player");
denied("好きな文は送れない", await send(as.coach, id.openConv, "free text"));
denied("少し変えた文も送れない", await send(as.coach, id.openConv, en.body + " "));
denied("翻訳は書き換えられない", await send(as.coach, id.openConv, en.body, { translated_body: "free text" }));
denied("他の立場の文は送れない", await send(as.coach, id.openConv, ja.body));
denied("他人になりすませない", await send(as.coach, id.openConv, en.body, { sender_id: id.adult }));
denied("解禁日前の選手には送れない", await send(as.coach, id.minorConv, en.body));
denied("保護者は送れない", await send(as.guardian, id.minorConv, ja.body));
denied("他人の会話には送れない", await send(as.unverified, id.openConv, en.body));
denied("未認証コーチは会話を始められない", await as.unverified.from("conversations").insert({ player_id: id.adult, recruiter_id: id.unverified }));
check("コーチは用意した文を送れる", !(await send(as.coach, id.openConv, en.body)).error);
check("未成年の選手は用意した文を送れる", !(await send(as.minor, id.minorConv, ja.body)).error);
for (let i = 0; i < 8; i++) await send(as.adult, id.openConv, ja.body);
const { data: rows } = await as.adult.from("messages").select("body, body_lang, translated_body").eq("conversation_id", id.openConv);
check("連打しても会話は増え続けない", rows.length === 8, `→ ${rows.length}件（見本2＋6のはず）`);
check("翻訳は DB が入れる", rows.filter((r) => r.body === ja.body).every((r) => r.body_lang === "ja" && r.translated_body === ja.translated_body));
const start = await as.minor.from("conversations").insert({ player_id: id.minor, recruiter_id: id.otherCoach });
check("選手は会話を始められる", !start.error || start.error.code === "23505", start.error?.message);
const seen = await as.guardian.from("messages").select("id").eq("conversation_id", id.minorConv);
check("保護者は子どもの会話を読める", seen.data?.length > 0);
check("他人の会話は読めない", (await as.unverified.from("messages").select("id").eq("conversation_id", id.openConv)).data?.length === 0);

// ---------- ウォッチリスト ----------
const w = { recruiter_id: id.coach, player_id: "30000000-0000-0000-0000-000000000008" };
await as.coach.from("watchlist_items").delete().match(w);
denied("メモは書けない", await as.coach.from("watchlist_items").insert({ ...w, note: "free text" }));
denied("他人のリストには入れられない", await as.coach.from("watchlist_items").insert({ ...w, recruiter_id: id.otherCoach }));
check("ウォッチリストに入れられる", !(await as.coach.from("watchlist_items").insert(w)).error);
await as.coach.from("watchlist_items").delete().match(w);
check("ウォッチリストから外せる", (await as.coach.from("watchlist_items").select("player_id").match(w)).data?.length === 0);

console.log(`合格 ${ok}・不合格 ${failed.length}`);
failed.slice(0, 40).forEach((f) => console.log("  ✗", f));
process.exit(failed.length ? 1 : 0);
