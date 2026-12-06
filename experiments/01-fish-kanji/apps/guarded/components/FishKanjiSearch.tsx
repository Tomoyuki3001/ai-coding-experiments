"use client";

import { useId, useMemo, useState } from "react";
import { FishKanjiCard } from "@/components/FishKanjiCard";
import { filterFishKanji } from "@/lib/fish-kanji";
import type { FishKanji } from "@/lib/fish-kanji";

interface FishKanjiSearchProps {
  items: FishKanji[];
}

export function FishKanjiSearch({ items }: FishKanjiSearchProps) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const results = useMemo(() => filterFishKanji(items, query), [items, query]);

  return (
    <section>
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-slate-700">
        右側パーツ（つくり）で検索
      </label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="例: 弱 / よわい / ジャク"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
      />
      <p className="mt-2 text-xs text-slate-500">
        つくりを漢字・ひらがな・カタカナで入力してください。
      </p>

      <p className="mt-3 text-sm text-slate-600" aria-live="polite">
        {results.length} 件
      </p>

      {results.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          該当するつくりはありません。
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {results.map((item) => (
            <FishKanjiCard key={`${item.kanji}-${item.hiragana}`} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
