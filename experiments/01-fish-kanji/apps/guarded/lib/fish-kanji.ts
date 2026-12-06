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

export function parseFishKanji(data: unknown): FishKanji[] {
  if (!Array.isArray(data)) {
    throw new Error("fish-kanji dataset must be an array");
  }

  const items: FishKanji[] = [];
  for (const entry of data as unknown[]) {
    if (!isFishKanji(entry)) {
      throw new Error("fish-kanji dataset contains an invalid entry");
    }
    items.push(entry);
  }
  return items;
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
