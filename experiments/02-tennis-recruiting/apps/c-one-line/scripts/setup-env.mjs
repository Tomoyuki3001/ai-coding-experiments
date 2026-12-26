// ローカル Supabase の接続情報（URL と Publishable key だけ）を .env.local に書き出す。
// 使い方: npx supabase start のあとに `npm run setup:env`
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const raw = execSync("npx supabase status -o json", { encoding: "utf8" });
const status = JSON.parse(raw.slice(raw.indexOf("{")));
const url = status.API_URL;
const key = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
if (!url || !key) {
  console.error("Supabase の接続情報を取得できませんでした。`npx supabase start` を実行してください。");
  process.exit(1);
}
writeFileSync(
  ".env.local",
  `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${key}\n`,
);
console.log(".env.local を書き出しました");
