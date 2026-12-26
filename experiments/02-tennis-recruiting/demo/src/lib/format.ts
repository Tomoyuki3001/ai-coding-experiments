// 言語に合わせたかっこ。日本語は全角、英語は半角
export function paren(locale: string, text: string): string {
  return locale === "ja" ? `（${text}）` : ` (${text})`;
}
