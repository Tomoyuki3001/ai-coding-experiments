# 依存ライブラリ一覧

追加したライブラリと、その理由を記録します。いずれも公式の組織が公開し、継続的に更新されているものです。
追加・更新したら `npm audit` で既知の脆弱性がないことを確認してください（2026-12-10 時点: 0 件）。

## 実行時（dependencies）

| パッケージ | 公開元 | 理由 |
| --- | --- | --- |
| `next` | Vercel | Web アプリのフレームワーク（App Router、Server Actions、Proxy） |
| `react` / `react-dom` | Meta（React チーム） | UI ライブラリ（Next.js の必須依存） |
| `@supabase/supabase-js` | Supabase | データベース・認証・リアルタイム受信のクライアント |
| `@supabase/ssr` | Supabase | Next.js のサーバー側で cookie ベースのログイン状態を扱うため |
| `zod` | Colin McDonnell（zod 公式） | フォーム入力・サーバーアクション引数の検証。週数千万ダウンロードの定番 |

## 開発時（devDependencies）

| パッケージ | 公開元 | 理由 |
| --- | --- | --- |
| `supabase` | Supabase | Supabase CLI。ローカルで Supabase を起動し、マイグレーション・型生成を行う（グローバルには入れない） |
| `typescript` | Microsoft | 型チェック |
| `@types/node` / `@types/react` / `@types/react-dom` | DefinitelyTyped | 型定義 |
| `tailwindcss` / `@tailwindcss/turbopack` | Tailwind Labs | スタイリング（create-next-app の標準構成） |
| `eslint` / `eslint-config-next` | OpenJS Foundation / Vercel | 静的解析（create-next-app の標準構成） |

## 使っていない外部サービス（モックで代用）

| 用途 | 代用方法 |
| --- | --- |
| 翻訳 API | `src/lib/translate.ts` のモック（定型句の置換＋「機械翻訳（モック）」ラベル） |
| メール送信 | DB トリガーが `mail_outbox` テーブルに記録し、アプリの「メール（モック）」画面で確認。認証メールはローカル Supabase 付属の Mailpit（http://127.0.0.1:54324）に届く |
| Web フォント | Google Fonts は使わず、OS 標準フォントを使用 |
