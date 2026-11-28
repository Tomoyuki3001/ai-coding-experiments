import rawFishKanji from "../../../data/fish-kanji.json";

export interface FishKanji {
  kanji: string;
  hiragana: string;
  katakana: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFishKanji(value: unknown): value is FishKanji {
  return (
    isRecord(value) &&
    typeof value.kanji === "string" &&
    typeof value.hiragana === "string" &&
    typeof value.katakana === "string"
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

export function filterFishKanji(items: FishKanji[], query: string): FishKanji[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (normalizedQuery === "") {
    return items;
  }

  return items.filter((item) =>
    [item.kanji, item.hiragana, item.katakana].some((field) =>
      field.toLocaleLowerCase().includes(normalizedQuery),
    ),
  );
}

export const fishKanjiList: FishKanji[] = parseFishKanji(rawFishKanji);
