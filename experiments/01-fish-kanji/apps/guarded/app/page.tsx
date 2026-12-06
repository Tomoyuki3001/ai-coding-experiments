import { FishKanjiSearch } from "@/components/FishKanjiSearch";
import { fishKanjiList } from "@/lib/fish-kanji";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">魚へん漢字検索</h1>
        <p className="mt-2 text-sm text-slate-600">
          右側のパーツ（つくり）から魚へん漢字を逆引きできます。
        </p>
      </header>
      <FishKanjiSearch items={fishKanjiList} />
    </main>
  );
}
