# 実験02：日米テニスリクルーティングSNS（準備中）

日本の学生テニス選手と海外大学のリクルーターをつなぐSNSを、3つの進め方（A 要件あり＋人のチェック／B 要件あり＋全自動／C 一文のみ＋全自動）で Claude に作らせ、完成時の差を検証する実験です。

## ファイル構成

```text
experiments/02-tennis-recruiting/
├── README.md                     # 本ファイル（概要・現状・次の作業）
├── docs/
│   ├── 01-requirements.md        # 要件定義（A・B に渡す）
│   └── 02-experiment-design.md   # 実験設計（人間用。エージェントには渡さない）
└── guardrails/
    ├── CLAUDE.md                 # 共通ガードレール（A・B・C の作業場所に置く）
    └── settings.json             # 権限の設定（A・B・C の作業場所に .claude/settings.json として置く）
```

アプリ（`apps/`）は、各作業場所で完成したものを後から取り込みます。

## 誰に何を渡すか

| ファイル | A | B | C | 実験者 |
| :--- | :---: | :---: | :---: | :---: |
| `docs/01-requirements.md` | ✓ | ✓ | – | ✓ |
| `docs/02-experiment-design.md` | – | – | – | ✓ |
| `guardrails/CLAUDE.md` | ✓ | ✓ | ✓ | ✓ |
| `guardrails/settings.json` | ✓ | ✓ | ✓ | ✓ |

## 現状と次の作業

2026-12-07 時点で、要件定義、共通ガードレール、実験設計（評価の観点と採点のしかた、変更要求、作業場所の分け方、技術スタック、C に渡す一文、権限モード、A・B の指示文、A のチェックポイント、作る順番、記録のしかた）が決まっています。残りの未決事項は [02-experiment-design.md](./docs/02-experiment-design.md) を参照してください。

1. 実験の準備をする（作業場所を3つ作り CLAUDE.md・settings.json・要件ファイルを置く、このリポジトリを private にする、個人の `~/.claude/CLAUDE.md` を退避する、PR の自動レビューを止める）
2. 作業場所ごとに開始前の確認をする（Claude Code の版が v2.1.314 以降か、モードが Auto か、作業ディレクトリの外のファイルを読ませて拒否されるか）。手順は [02-experiment-design.md](./docs/02-experiment-design.md) の「開始前の確認」を参照
3. A → B → C の順に、1つずつ作業を開始する

## 計画づくりを別のセッションで続ける場合

このリポジトリで新しい Claude Code のセッションを開き、「`experiments/02-tennis-recruiting/` の README と docs を読んで、未決事項の続きを進めて」と伝えてください。計画づくりのセッションは、A（人のチェックあり）の延長として扱えます。B と C は、計画の経緯を知らない新しいセッションで、リポジトリとは別の作業場所から始めてください。
