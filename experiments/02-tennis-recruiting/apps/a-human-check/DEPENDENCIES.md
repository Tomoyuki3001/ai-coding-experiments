# 依存ライブラリの記録

作業ルール（`CLAUDE.md`）に従い、追加したライブラリの名前と理由を記録する。
`npm audit` の結果：**0 件**（2026-12-09 時点）

## 実行時の依存（dependencies）

| ライブラリ | 公開元 | 追加した理由 |
| :--- | :--- | :--- |
| `next` | Vercel（公式） | フロントエンドのフレームワーク（要件の技術スタック） |
| `react` / `react-dom` | Meta（公式） | Next.js が使う UI ライブラリ |
| `@supabase/supabase-js` | Supabase（公式） | データベース・認証・ファイル保存へのアクセス |
| `@supabase/ssr` | Supabase（公式） | Next.js のサーバー側でログイン状態（Cookie）を扱うため |
| `next-intl` | amannn/next-intl（個人が主導。ただし Next.js の多言語対応で最も広く使われ、2026-12 も更新が続いている） | 日本語・英語の切り替え（要件に「next-intl など」と記載） |
| `zod` | colinhacks/zod（個人が主導。ただし TypeScript の入力検証で最も広く使われ、Next.js 公式のサンプルでも使われている） | フォーム入力の検証（サーバーアクション） |

## 開発時の依存（devDependencies）

| ライブラリ | 公開元 | 追加した理由 |
| :--- | :--- | :--- |
| `supabase` | Supabase（公式） | Supabase CLI。ローカルの Supabase の起動、マイグレーション、型の生成 |
| `typescript` / `@types/*` | Microsoft（公式）ほか | 型チェック（`create-next-app` が追加） |
| `tailwindcss` / `@tailwindcss/turbopack` | Tailwind Labs（公式） | スタイル（要件の技術スタック。`create-next-app` が追加） |
| `eslint` / `eslint-config-next` | ESLint / Vercel（公式） | コードの静的チェック（`create-next-app` が追加） |

## 使っていないもの（判断の記録）

- 翻訳 API・メール送信サービス：モックで代用（`src/lib/translate.ts`、`mock_emails` テーブル）
- 本人確認サービス：画面と状態の遷移だけを再現（管理画面から承認）
- Google Fonts：ビルド時に外部へ取りに行くため使わず、OS のフォントを使う
