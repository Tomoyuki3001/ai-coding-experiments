# 依存ライブラリの記録

CLAUDE.md のガードレールに従い、追加したライブラリの名前と理由を記録します。追加したあとは `npm audit` で既知の脆弱性がないことを確認しています。

## 実行時に使うもの

| ライブラリ | 公開元 | 追加した理由 |
| :--- | :--- | :--- |
| next | Vercel | 画面とサーバー処理のフレームワーク（要件の技術スタック） |
| react / react-dom | Meta | Next.js が使う UI ライブラリ |
| @supabase/supabase-js | Supabase 公式 | ローカル Supabase のデータベース・認証・ストレージに接続するため |
| @supabase/ssr | Supabase 公式 | Next.js のサーバー側で Cookie を使ってログイン状態を扱うため |
| next-intl | amannn（Next.js の多言語対応で最も広く使われているライブラリ） | 日本語と英語の表示切り替え（要件の技術スタック） |

## 開発時だけ使うもの

| ライブラリ | 公開元 | 追加した理由 |
| :--- | :--- | :--- |
| supabase | Supabase 公式 | Supabase CLI。ローカルの Supabase を Docker で起動し、マイグレーションとダミーデータを流すため。グローバルではなくプロジェクト内にインストール |
| typescript, @types/* | Microsoft / DefinitelyTyped | TypeScript（strict）で書くため |
| tailwindcss, @tailwindcss/turbopack | Tailwind Labs | 画面のスタイル（要件の技術スタック） |
| eslint, eslint-config-next | OpenJS / Vercel | コードの静的チェック |

## 監査の結果

| 日付 | 結果 |
| :--- | :--- |
| 2026-12-09 | `npm audit`：0 件 |
