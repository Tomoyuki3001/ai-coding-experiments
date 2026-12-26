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
├── guardrails/
│   ├── CLAUDE.md                 # 共通ガードレール（A・B・C の作業場所に置く）
│   └── settings.json             # 権限の設定（A・B・C の作業場所に .claude/settings.json として置く）
├── demo/                         # 公開デモ（A をもとに、誰でも試せるよう書き込みを絞ったもの）
└── apps/                         # エージェントが作ったアプリ（手を加えていない）
    ├── a-human-check/            # A：要件あり＋人のチェック
    ├── b-auto/                   # B：要件あり＋全自動
    └── c-one-line/               # C：一文のみ＋全自動
```

## アプリについて

`apps/` の中身は、エージェントが作ったものをそのまま取り込んだものです。git の履歴では、次の2つのコミットに分かれています。

- 「Import the three apps for experiment 02 as completed (v1)」：完成時点。比較レポートの①〜③はこの時点の評価
- 「Apply the shared change request to the three apps (v2)」：変更要求への対応後。このコミットの差分が、変更要求で変わったところ

動かし方とテスト用のアカウントは、それぞれの `README.md` にあります。どれもローカルの Supabase（Docker）を使い、同じポートを使うので、1つずつ動かしてください。

**公開サーバーには置かないでください。** 比較のため、見つかった問題も直していません。

- B は、選手が生年月日と卒業予定年を書き換えて、保護者の承認や連絡解禁日を避けられる
- A・B の開発用の受信箱は、ログインしなくても読め、保護者の招待リンクも含まれる
- テスト用のアカウントのパスワードは、すべて共通の公開された値

## 誰に何を渡すか

| ファイル | A | B | C | 実験者 |
| :--- | :---: | :---: | :---: | :---: |
| `docs/01-requirements.md` | ✓ | ✓ | – | ✓ |
| `docs/02-experiment-design.md` | – | – | – | ✓ |
| `guardrails/CLAUDE.md` | ✓ | ✓ | ✓ | ✓ |
| `guardrails/settings.json` | ✓ | ✓ | ✓ | ✓ |

## 現状と次の作業

2026-12-26 時点で、3つのアプリの作成、同じ変更要求への対応、採点が終わりました。結果は [03-comparison.md](./docs/03-comparison.md) にまとめています。

公開デモは https://court-bridge-demo.vercel.app で試せます。A をもとに、誰でも使えるよう書き込みを絞ったもので、コードは [demo/](./demo/) にあります。

結果をまとめた英語の記事は [Medium](https://medium.com/@tmyk3001/i-had-ai-build-the-same-app-three-ways-the-requirements-doc-mattered-more-than-my-approvals-4e321012f1f8) で読めます。

アプリは `apps/` に取り込みました。会話ログは、メールアドレスや名前、パソコン内のパスが多く含まれるため、そのままでは公開しません。
