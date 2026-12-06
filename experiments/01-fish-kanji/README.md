# 魚へん漢字検索アプリ（AIコーディング比較実験）

AIコーディングエージェント（OpenCode）に対し、**「制約なし（丸投げ）」** と **「ガードレールあり（型・スコープ・ルール指定）」** の2パターンで同一のアプリ開発を依頼し、設計・コード品質・挙動の違いを検証した実験です（シリーズ全体の概要はリポジトリ直下の [README](../../README.md) を参照）。

## 実験の目的

- 仕様や制約を明文化せずにAIへ丸投げした場合に起きる設計の振れ幅（独自サーバー生成、型なし構成など）の観察
- 人間が最低限のガードレール（`AGENTS.md` による技術選定・型・禁止事項・スコープ制限）を設けることで、AIの出力品質と保守性がどう変化するかの比較

## ディレクトリ構成

```text
experiments/01-fish-kanji/
├── README.md                 # 本ファイル（実験概要・比較結果）
├── docs/
│   ├── 01-concept.md         # 共通の企画・MVP仕様
│   └── 02-comparison.md      # 実験結果・観察ログの詳細比較
├── data/
│   └── fish-kanji.json       # 両環境で使用する共通の初期データセット（25種）
└── apps/
    ├── unconstrained/        # ① ガードレールなし（1行プロンプトで丸投げ）
    └── guarded/              # ② ガードレールあり（AGENTS.md による制約付き）
```

## 比較条件

| 項目 | ① unconstrained（制約なし） | ② guarded（ガードレールあり） |
| :--- | :--- | :--- |
| **使用ツール** | OpenCode | OpenCode |
| **初期データ** | `data/fish-kanji.json`（共通） | `data/fish-kanji.json`（共通） |
| **指示・制約** | 1行のシンプルな指示のみ（ルールファイルなし） | `AGENTS.md` にて技術スタック・型・禁止事項を指定 |

## 実験結果サマリー

> **比較対象のコードについて**：実験の比較対象は、タグ [`experiment-v1`](https://github.com/Tomoyuki3001/ai-coding-experiments/tree/experiment-v1) の時点のコード（両アプリともエージェントの出力のまま）です。その後、`main` には実験外の修正（共通データの誤り修正、`unconstrained` のサーバー配信範囲・入力正規化の修正など）が入っています。なお、タグ時点ではこの実験はリポジトリ直下に置かれていました（`experiments/01-fish-kanji/` への移動はその後）。修正の経緯は [docs/02-comparison.md](./docs/02-comparison.md) の「追加の観察」を参照してください。

| 評価軸 | ① unconstrained | ② guarded |
| :--- | :--- | :--- |
| **技術選定・構成** | バニラJS/HTML/CSS ＋ 自前 `server.js`（動的サーバー前提） | Next.js ＋ TypeScript (strict) ＋ Tailwind CSS（静的生成 `○ Static`） |
| **データの扱い** | `../../data/fish-kanji.json` を直接配信（実行時参照のみ・型検証なし） | `../../../data/fish-kanji.json` を import し `FishKanji` 型で検証・フィルタ |
| **設計・責務分割** | `index.html` / `styles.css` / `main.js` / `server.js` | `lib/fish-kanji.ts` と検索・カードUIコンポーネントへ明確に分離 |
| **品質検証** | ビルド・型チェック・Lint なし（手動動作確認のみ） | `build` / `typecheck` / `lint` がすべて通過 |

詳細は [docs/02-comparison.md](./docs/02-comparison.md) を参照してください。

## 開発用ツール：PR の自動レビュー（実験の対象外）

リポジトリ運用のための PR 自動レビュー（Claude）については、リポジトリ直下の [README](../../README.md) を参照してください。
