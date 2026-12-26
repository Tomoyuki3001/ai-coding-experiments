import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ログイン状態（cookie）に依存するページが中心なので、Cache Components は使わない
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
