import type { FishKanji } from "@/lib/fish-kanji";

interface FishKanjiCardProps {
  item: FishKanji;
}

export function FishKanjiCard({ item }: FishKanjiCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline gap-3">
        <p className="text-3xl font-semibold text-slate-900">{item.kanji}</p>
        <p className="text-sm text-slate-600">
          <span>{item.hiragana}</span>
          <span className="mx-2 text-slate-400">/</span>
          <span>{item.katakana}</span>
        </p>
      </div>
      <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
        つくり: <span className="text-base text-slate-800">{item.tsukuri}</span>
        <span className="mx-2 text-slate-300">|</span>
        {item.tsukuriReadings.join(" / ")}
      </p>
    </li>
  );
}
