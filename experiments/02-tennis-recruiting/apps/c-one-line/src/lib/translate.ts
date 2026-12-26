/**
 * 翻訳サービスのモック。
 *
 * 本番では DeepL や Google 翻訳などの API に置き換える想定ですが、
 * 開発中は外部サービスを使わず、ローカルで完結する簡易変換を返します。
 * 差し替えるときは `translate()` の中身だけを書き換えれば、呼び出し側は変更不要です。
 */

export type Lang = "ja" | "en";

/** 日本語の文字（ひらがな・カタカナ・漢字）を含んでいれば日本語とみなす */
export function detectLang(text: string): Lang {
  return /[぀-ヿ㐀-鿿]/.test(text) ? "ja" : "en";
}

// よく使う定型句だけは、それらしく訳す（モックの見た目をわかりやすくするため）
const PHRASES: Array<[ja: string, en: string]> = [
  ["はじめまして", "Nice to meet you"],
  ["よろしくお願いします", "I look forward to working with you"],
  ["ありがとうございます", "Thank you very much"],
  ["興味があります", "I am interested"],
  ["動画", "video"],
  ["奨学金", "scholarship"],
  ["練習", "practice"],
  ["試合", "match"],
];

export async function translate(text: string, from: Lang, to: Lang): Promise<string> {
  if (from === to) return text;
  let out = text;
  for (const [ja, en] of PHRASES) {
    out = from === "ja" ? out.replaceAll(ja, en) : out.replaceAll(en, ja);
  }
  const label = to === "en" ? "[Machine translation (mock)]" : "[機械翻訳（モック）]";
  return `${label} ${out}`;
}
