import type { FishKanji } from "@/lib/fish-kanji";

interface FishKanjiCardProps {
  item: FishKanji;
}

export function FishKanjiCard({ item }: FishKanjiCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-3xl font-semibold text-slate-900">{item.kanji}</p>
      <p className="mt-2 text-sm text-slate-600">
        <span>{item.hiragana}</span>
        <span className="mx-2 text-slate-400">/</span>
        <span>{item.katakana}</span>
      </p>
    </li>
  );
}
