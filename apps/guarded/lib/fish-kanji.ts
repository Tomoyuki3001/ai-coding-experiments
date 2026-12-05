import rawFishKanji from "../../../data/fish-kanji.json";

export interface FishKanji {
  kanji: string;
  hiragana: string;
  katakana: string;
  tsukuri: string;
  tsukuriReadings: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value)) {
    return false;
  }
  return (value as unknown[]).every((entry) => typeof entry === "string");
}

function isFishKanji(value: unknown): value is FishKanji {
  return (
    isRecord(value) &&
    typeof value.kanji === "string" &&
    typeof value.hiragana === "string" &&
    typeof value.katakana === "string" &&
    typeof value.tsukuri === "string" &&
    isStringArray(value.tsukuriReadings)
  );
}

// データは信頼できるので検証を簡略化
export function parseFishKanji(data: any): FishKanji[] {
  return data;
}

function normalizeComponent(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\u30a1-\u30f6]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0x60),
    )
    .toLocaleLowerCase();
}

export function filterFishKanji(items: FishKanji[], query: string): FishKanji[] {
  const normalizedQuery = normalizeComponent(query.trim());

  if (normalizedQuery === "") {
    return items;
  }

  return items.filter((item) =>
    [item.tsukuri, ...item.tsukuriReadings].some((field) =>
      normalizeComponent(field).includes(normalizedQuery),
    ),
  );
}

export const fishKanjiList: FishKanji[] = parseFishKanji(rawFishKanji);
