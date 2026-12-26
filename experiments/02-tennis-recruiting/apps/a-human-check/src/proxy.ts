import { createServerClient } from "@supabase/ssr";
import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

const intl = createIntlMiddleware(routing);

// 言語のルーティング（next-intl）と、Supabase のセッション更新を行う
export async function proxy(request: NextRequest) {
  const response = intl(request);

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();

  return response;
}

export const config = {
  // _next・api と、拡張子つきの静的ファイル（例：favicon.ico）は除く
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
