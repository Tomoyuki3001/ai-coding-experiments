# 魚へん漢字検索アプリ（AIコーディング比較実験）

AIコーディングエージェント（OpenCode）に対し、**「制約なし（丸投げ）」** と **「ガードレールあり（型・スコープ・ルール指定）」** の2パターンで同一のアプリ開発を依頼し、設計・コード品質・挙動の違いを検証した実験リポジトリです。

## 実験の目的

- 仕様や制約を明文化せずにAIへ丸投げした場合に起きる設計の振れ幅（独自サーバー生成、型なし構成など）の観察
- 人間が最低限のガードレール（`AGENTS.md` による技術選定・型・禁止事項・スコープ制限）を設けることで、AIの出力品質と保守性がどう変化するかの比較

## ディレクトリ構成

```text
.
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

> **比較対象のコードについて**：実験の比較対象は、タグ [`experiment-v1`](https://github.com/Tomoyuki3001/sakana-kanji-lab/tree/experiment-v1) の時点のコード（両アプリともエージェントの出力のまま）です。その後、`main` には実験外の修正（共通データの誤り修正、`unconstrained` のサーバー配信範囲・入力正規化の修正など）が入っています。修正の経緯は [docs/02-comparison.md](./docs/02-comparison.md) の「追加の観察」を参照してください。

| 評価軸 | ① unconstrained | ② guarded |
| :--- | :--- | :--- |
| **技術選定・構成** | バニラJS/HTML/CSS ＋ 自前 `server.js`（動的サーバー前提） | Next.js ＋ TypeScript (strict) ＋ Tailwind CSS（静的生成 `○ Static`） |
| **データの扱い** | `../../data/fish-kanji.json` を直接配信（実行時参照のみ・型検証なし） | `../../../data/fish-kanji.json` を import し `FishKanji` 型で検証・フィルタ |
| **設計・責務分割** | `index.html` / `styles.css` / `main.js` / `server.js` | `lib/fish-kanji.ts` と検索・カードUIコンポーネントへ明確に分離 |
| **品質検証** | ビルド・型チェック・Lint なし（手動動作確認のみ） | `build` / `typecheck` / `lint` がすべて通過 |

詳細は [docs/02-comparison.md](./docs/02-comparison.md) を参照してください。

## 開発用ツール：PR の自動レビュー（実験の対象外）

この節は比較実験とは関係のない、リポジトリ運用のための仕組みです。

`.github/workflows/claude-review.yml` により、リポジトリ所有者が PR を作成・更新すると Claude（`anthropics/claude-code-action`）が差分をレビューしてコメントを付けます。

- Claude が行うのは**指摘のみ**です（インラインコメントと総評）。コードの変更・push・マージ・承認は行いません。
- マージするかどうかは、コメントを読んだうえで人間が判断します。
- 動作には、Claude GitHub App のインストールと、Actions Secrets への `CLAUDE_CODE_OAUTH_TOKEN` の登録が必要です。
- 今後、比較実験の続きを行う場合は、Claude のレビューコメントが実験結果に影響しないよう、実験用の PR ではこのワークフローを止めるか、コメントを参照しないようにしてください。
