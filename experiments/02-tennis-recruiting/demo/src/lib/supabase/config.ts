// ローカル Supabase の接続先。環境変数がなければ `npx supabase start` の既定値を使う。
// publishable key は公開前提のキー（RLS で守る）なので、既定値をコードに持ってよい。
// Vercel では既定値を使わず、設定し忘れたらビルドを止める。
if (process.env.VERCEL && !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
  throw new Error("Vercel の環境変数 NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を設定してください");
}
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";
