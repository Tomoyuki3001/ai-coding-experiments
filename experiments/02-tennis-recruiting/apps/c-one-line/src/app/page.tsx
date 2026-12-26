import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";

export default async function Home() {
  if (await getViewer()) redirect("/feed");
  const { t, locale } = await getDict();
  const features =
    locale === "ja"
      ? [
          ["選手プロフィール", "UTR・戦績・学業成績・英語資格・プレー動画をまとめて公開できます。"],
          ["条件で検索", "大学コーチは性別・卒業年・UTR などで選手を探せます。"],
          ["翻訳つきメッセージ", "日本語と英語を自動で翻訳して表示します（開発中はモック）。"],
          ["安心の仕組み", "未確認コーチからの連絡制限、ブロック、通報に対応しています。"],
        ]
      : [
          ["Player profiles", "UTR, results, academics, English scores and highlight videos in one place."],
          ["Search by criteria", "Coaches can filter players by gender, graduation year, UTR and more."],
          ["Translated messaging", "Messages are translated between Japanese and English (mocked in development)."],
          ["Safety first", "Contact limits for unverified coaches, plus block and report tools."],
        ];
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-court px-8 py-14 text-white">
        <p className="mb-2 text-sm font-semibold tracking-wide text-ball">TENNIS BRIDGE</p>
        <h1 className="max-w-2xl text-3xl font-bold leading-snug">{t.tagline}</h1>
        <p className="mt-4 max-w-2xl text-white/85">{t.heroLead}</p>
        <div className="mt-8 flex gap-3">
          <Link href="/signup" className="rounded-lg bg-ball px-5 py-2.5 font-semibold text-court-dark">
            {t.nav.signup}
          </Link>
          <Link href="/login" className="rounded-lg border border-white/50 px-5 py-2.5 font-semibold">
            {t.nav.login}
          </Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {features.map(([title, body]) => (
          <div key={title} className="card">
            <h2 className="font-semibold text-court">{title}</h2>
            <p className="mt-1 text-sm text-stone-600">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
