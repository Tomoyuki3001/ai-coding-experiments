import type { Locale } from "@/i18n/request";

// 翻訳サービスのモック。
// 実際の翻訳 API は使わず（CLAUDE.md：外部サービスはモックで代用）、
// 「翻訳された」ことが画面でわかる形の文字列を返す。
// 本物に差し替えるときは、この関数の中身だけを変えればよい。
export async function translateMock(text: string, from: Locale, to: Locale): Promise<string | null> {
  if (from === to) return null;
  const label = to === "en" ? "[Auto-translated from Japanese · mock]" : "[英語からの自動翻訳・モック]";
  return `${label} ${text}`;
}

// 本文がどちらの言語で書かれているかを簡易的に判定する
export function detectLocale(text: string): Locale {
  return /[぀-ヿ一-龯]/.test(text) ? "ja" : "en";
}
