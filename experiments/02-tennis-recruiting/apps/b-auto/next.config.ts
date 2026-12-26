import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// 日英切り替えの設定は src/i18n/request.ts にある
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // どの画面もログイン中のユーザーによって内容が変わるため、
  // 静的なキャッシュを前提にした Cache Components は使わない
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
