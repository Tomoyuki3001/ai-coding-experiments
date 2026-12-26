import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Tennis Bridge",
  description: "日本の学生テニス選手と米国大学テニス部リクルーターをつなぐ SNS",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
