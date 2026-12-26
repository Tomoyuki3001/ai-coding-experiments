# Court Bridge — 日米テニスリクルーティングSNS（ポートフォリオ）

日本の学生テニス選手と、米国の大学のテニス部リクルーターをつなぐ SNS です。
未成年の保護（保護者の承認・閲覧）と、NCAA の連絡ルールに合わせた**連絡解禁日の制御**を、画面だけでなくデータベース（RLS）で行うのが見どころです。

> 大学・人物・イベントはすべて架空です。本人確認・翻訳・メール送信はモックです。実運用は想定していません。

## ドキュメント

| ファイル | 内容 |
| :--- | :--- |
| [01-requirements.md](01-requirements.md) | 要件定義 |
| [docs/02-database-design.md](docs/02-database-design.md) | DB 設計（テーブル・判定関数・RLS） |
| [docs/03-screens.md](docs/03-screens.md) | 画面一覧・画面の流れ |
| [DEPENDENCIES.md](DEPENDENCIES.md) | 依存ライブラリと追加理由 |
| [WORKLOG.md](WORKLOG.md) | 作業ログと、人に確認したポイント |

## 必要なもの

- Node.js 20 以上（開発は 26 で確認）
- Docker（ローカルの Supabase を動かすため）

外部サービスへの登録は不要です。すべてローカルで動きます。

## 起動方法

```powershell
npm install
npm run db:start
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

- `npm run db:start` はローカルの Supabase を起動し、初回はマイグレーションとダミーデータ（`supabase/seed.sql`）を入れます
- 接続先はローカルの既定値をコードに持っているので、`.env` の作成は不要です。変える場合は `.env.example` を参照
- 止めるときは `npx supabase stop`

## デモアカウント

パスワードはすべて `password123`（ローカル専用のテスト値）。

| メールアドレス | 立場 | 見どころ |
| :--- | :--- | :--- |
| `player04@demo.local` | 選手・成人・連絡解禁済み | リクルーターとのやり取り |
| `player16@demo.local` | 選手・未成年・解禁前 | 自分から連絡はできるが、リクルーターは返信できない |
| `player30@demo.local` | 選手・書類未提出 | 本人確認の進み具合の画面 |
| `coach.miller@pcu.edu` | 認証済みリクルーター | 選手検索・連絡可否のバッジ・ウォッチリスト |
| `d.kim@cmu-wa.edu` | 未認証リクルーター | 検索はできるが、メッセージは送れない |
| `guardian16@demo.local` | player16 の保護者 | 子どものやり取りを閲覧のみ |
| `admin@demo.local` | 管理者 | 審査キュー・解禁日ルールの変更・モック受信箱 |

保護者の招待メールなど、アプリが「送った」メールは http://localhost:3000/ja/dev/mailbox に届きます。

## 主な機能

| 立場 | できること |
| :--- | :--- |
| 選手 | 登録・本人確認書類の提出・保護者の招待、プロフィール編集（戦績・UTR・動画・学業・公開範囲）、投稿、フォロー、大学のフォロー、イベントへの参加予定、リクルーターへのメッセージ |
| 保護者 | 招待からの登録、子どもとリクルーターのメッセージの閲覧（送信不可） |
| リクルーター | 大学メールでの登録・認証、選手検索、ウォッチリスト（メモ付き）、イベント参加選手の「気になる」保存、解禁日以降のメッセージ、所属大学ページの編集、イベント登録 |
| 管理者 | 選手・リクルーターの審査、連絡解禁日のルール変更、通報の対応、モック受信箱 |
| 共通 | 通報・ブロック、日英の表示切り替え、メッセージのモック翻訳 |

## 連絡解禁日の制御

- 解禁日 ＝ 卒業予定年（高校）の 2 年前の 6 月 15 日（管理画面で変更可）
- リクルーターが選手に連絡できる条件は、DB 関数 `can_recruiter_contact` に集約しています：認証済み・選手が承認済み・解禁日以降・ブロックなし
- 画面でボタンを無効にするだけでなく、`conversations` と `messages` の INSERT ポリシー（RLS）がこの関数を呼び、条件を満たさない送信を DB が拒否します

## テスト

```powershell
npm run test:rls
```

各ロール（選手・保護者・リクルーター・管理者）として SQL を実行し、許可・拒否が設計どおりかを確認します（61 件）。トランザクション内で実行して最後にロールバックするので、データは変わりません。

## その他のコマンド

| コマンド | 内容 |
| :--- | :--- |
| `npm run db:reset` | ローカル DB を作り直し、ダミーデータを入れ直す（**ローカルのデータは消えます**） |
| `npm run db:types` | DB から TypeScript の型（`src/lib/database.types.ts`）を作り直す |
| `python scripts/messages_src.py` | 日英の文言ファイル（`messages/*.json`）を作り直す |

## 技術スタック

Next.js 16（App Router）・TypeScript（strict）・Tailwind CSS 4・Supabase（ローカル：PostgreSQL / Auth / Storage）・next-intl
