// 翻訳のモック。本物の翻訳 API に差し替えるときは translate() の中身だけを変える
export type Lang = "ja" | "en";

export function detectLang(text: string): Lang {
  return /[぀-ヿ㐀-鿿]/.test(text) ? "ja" : "en";
}

export async function translate(text: string, from: Lang): Promise<string> {
  return from === "ja" ? `[English (mock translation)] ${text}` : `[日本語訳（モック）] ${text}`;
}
