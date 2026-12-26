import type { Database } from "@/lib/database.types";
import { createBrowserClient } from "@supabase/ssr";

/** ブラウザ用の Supabase クライアント（リアルタイム受信に使う） */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
