import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "魚へん漢字検索",
  description: "魚へんの漢字と読み方を検索できます。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
