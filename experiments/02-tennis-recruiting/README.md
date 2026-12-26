# 実験02：日米テニスリクルーティングSNS

日本の学生テニス選手と海外大学のリクルーターをつなぐSNSを、3つの進め方（A 要件あり＋人のチェック／B 要件あり＋全自動／C 一文のみ＋全自動）で Claude に作らせ、完成時の差を検証する実験です。

## ファイル構成

```text
experiments/02-tennis-recruiting/
├── README.md                     # 本ファイル（概要・現状・次の作業）
├── docs/
│   ├── 01-requirements.md        # 要件定義（A・B に渡す）
│   ├── 02-experiment-design.md   # 実験設計（人間用。エージェントには渡さない）
│   └── 03-comparison.md          # 比較レポート（結果）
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

2026-12-26 時点で、3つのアプリの作成、同じ変更要求への対応、採点が終わりました。結果は [03-comparison.md](./docs/03-comparison.md) にまとめています。

残りの作業は次のとおりです。

1. 3つのアプリを `apps/` に取り込む
2. 会話ログを、個人情報やパソコン内のパスを伏せたうえで取り込む
