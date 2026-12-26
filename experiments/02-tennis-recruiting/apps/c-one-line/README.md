# Tennis Bridge

日本の学生テニス選手と、アメリカの大学テニス部リクルーター（コーチ）をつなぐ SNS です。
開発はすべてローカルで完結します（Supabase はローカルの Docker 上で動かし、翻訳とメール送信はモックです）。

## 主な機能

| 機能 | 内容 |
| --- | --- |
| 新規登録・ログイン | 「選手」か「大学リクルーター」を選んで登録 |
| 選手プロフィール | 性別、卒業予定年、学校、利き手、身長、UTR、国内・ITF ランキング、GPA、英語資格、希望専攻、プレー動画 URL、実績 |
| リクルータープロフィール | 大学名、ディビジョン（NCAA D1〜NJCAA）、男女チーム、役職、州、確認済みバッジ |
| 選手検索 | キーワード・性別・卒業年・UTR 範囲で絞り込み |
| フィード | 近況・試合結果・募集情報の投稿 |
| メッセージ | 選手とリクルーターの 1 対 1 チャット。日英を自動判定して翻訳（モック）を併記。リアルタイム受信、既読表示 |
| 気になる選手 | リクルーター専用のメモつきお気に入りリスト（本人にしか見えない） |
| メール通知（モック） | 新着メッセージ時に通知メールを「メール（モック）」画面に記録 |
| 日本語 / English 切り替え | 画面右上のボタンで切り替え |

### 安全のための仕組み（選手には未成年が多いため）

- 選手同士・リクルーター同士ではメッセージできない（選手 × リクルーターのみ）
- 運営が所属を確認していない「未確認」リクルーターは、選手が許可した場合しか連絡できない
- リクルーターは自分で「確認済み」にできない（運営が Supabase Studio で `recruiter_profiles.verified` を変更）
- ブロックすると、相手との新しい会話・メッセージ送信ができなくなる
- 通報は運営だけが Studio で閲覧できる
- 選手は「検索結果に公開しない」設定ができる
- これらはすべてデータベースの RLS（行レベルセキュリティ）で強制しており、`npm run test:rls` で確認できる

## 必要なもの

- Node.js 20 以上
- Docker Desktop（起動しておく）

## はじめかた

```powershell
npm install
```

```powershell
npm run db:start
```

初回は Docker イメージの取得に数分かかります。起動したら接続情報を `.env.local` に書き出します（コミットされません）。

```powershell
npm run setup:env
```

```powershell
npm run dev
```

http://localhost:3000 を開きます。

### テスト用アカウント（シードデータ・架空）

パスワードはすべて `password123` です。

| メールアドレス | 種別 | 備考 |
| --- | --- | --- |
| player1@example.com | 選手 | 山田 太郎。確認済みコーチ coach2 と会話あり |
| player2@example.com | 選手 | 佐藤 花子。未確認コーチからの連絡も許可 |
| player3@example.com | 選手 | 鈴木 健 |
| coach1@example.com | リクルーター | 確認済み（NCAA D1 女子） |
| coach2@example.com | リクルーター | 確認済み（NCAA D2 男子） |
| coach3@example.com | リクルーター | 未確認（NJCAA） |

## 便利なコマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド |
| `npm run lint` / `npm run typecheck` | 静的解析 / 型チェック |
| `npm run test:rls` | RLS（権限）が正しく効いているかの確認 |
| `npm run db:start` / `npm run db:stop` | ローカル Supabase の起動 / 停止 |
| `npm run db:types` | DB スキーマから TypeScript 型を再生成 |
| `npm run db:reset` | ローカル DB を作り直してシードを再投入（ローカルのデータは消えます） |

ローカルの管理画面:

- Supabase Studio（DB の閲覧・リクルーターの確認済み設定・通報の確認）: http://127.0.0.1:54323
- Mailpit（認証まわりのメールの受信箱）: http://127.0.0.1:54324

## 構成

```
src/
  app/              画面（Next.js App Router）
  components/       共通コンポーネント
  lib/
    actions/        サーバーアクション（入力は zod で検証）
    supabase/       Supabase クライアント（サーバー用・ブラウザ用）
    i18n.ts         日本語 / 英語の文言
    translate.ts    翻訳モック（本番では翻訳 API に差し替え）
  proxy.ts          セッション更新と未ログイン時のリダイレクト
supabase/
  migrations/       テーブル・RLS・トリガー
  seed.sql          サンプルデータ
tests/rls-check.mjs RLS の確認スクリプト
```

## 本番化に向けて残っていること

- 翻訳モックを実際の翻訳 API に置き換える（`src/lib/translate.ts`）
- メール通知を実際のメール送信サービスに置き換える（`mail_outbox` を読み出して送るワーカーなど）
- リクルーターの所属確認の運用フロー（大学ドメインのメール確認など）
- 未成年の保護者同意の確認フロー
- プロフィール写真・動画のアップロード（現在は URL のみ）
