# テニスブリッジ（Tennis Bridge）

日本の高校生・大学生テニス選手と、アメリカの大学テニス部のリクルーターをつなぐ SNS です。ポートフォリオ用の作品で、要件は [01-requirements.md](01-requirements.md) にあります。

登場する人物・大学・イベントはすべて架空です。本人確認・翻訳・メール送信はモックで動いています。

## 必要なもの

- Node.js（v20 以上）
- Docker Desktop（ローカルの Supabase を動かすため）

外部サービスへの登録は不要です。すべてローカルで動きます。

## 起動方法

1. 依存パッケージを入れる

   ```powershell
   npm install
   ```

2. ローカルの Supabase を起動する（初回は Docker イメージの取得に時間がかかります）

   ```powershell
   npx supabase start
   ```

   初めて起動したときは、`supabase/migrations/` のスキーマと `supabase/seed.sql` のダミーデータが自動で入ります。

3. 接続情報を `.env.local` に書く（このファイルはコミットしません）

   ```powershell
   npx supabase status
   ```

   表示された `API_URL` と `PUBLISHABLE_KEY` を使って、プロジェクト直下に `.env.local` を作ります。

   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=（PUBLISHABLE_KEY の値）
   ```

4. 開発サーバーを起動して http://localhost:3000 を開く

   ```powershell
   npm run dev
   ```

### ダミーデータを入れ直したいとき

`npx supabase db reset` はローカルのデータベースを作り直し、それまでのデータをすべて消します。消したくないデータがない場合にだけ使ってください。

## デモ用アカウント

パスワードはすべて `password123` です（ログイン画面にも一覧があります）。

| 役割 | メールアドレス | 見どころ |
| :--- | :--- | :--- |
| リクルーター（認証済み） | emily.carter@pacificcoast.edu.test | 条件検索、ウォッチリスト、メッセージ（英語表示） |
| リクルーター（審査中） | maria.lopez@desertsun.edu.test | 認証前は選手にメッセージを送れない |
| 選手（18歳・高3） | ren.sato@player.test | プロフィール、投稿、大学のフォロー |
| 選手（17歳・高3・保護者あり） | misaki.suzuki@player.test | 未成年。保護者がやり取りを閲覧できる |
| 選手（16歳・高1・連絡解禁前） | yamato.ito@player.test | リクルーターからは 2027年6月15日まで連絡できない |
| 保護者 | yumi.suzuki@parent.test | 娘（鈴木美咲さん）とリクルーターのやり取りを閲覧 |
| 管理者 | admin@tennis-sns.test | 本人確認・保護者・リクルーターの審査、通報の確認 |

新しく選手として登録すると、プロフィール入力 → 身分証の提出 → （18歳未満なら）保護者の招待 → 管理者の承認、の流れを体験できます。保護者への招待メールは画面下の「開発用メールボックス」に届きます。

## 主な画面

| パス | 内容 |
| :--- | :--- |
| `/home` | タイムライン（フォロー中／すべて）と投稿 |
| `/search` | リクルーター向けの選手検索（卒業予定年、UTR、性別、利き手、プレースタイル、TOEFL、地域など） |
| `/watchlist` | 気になる選手の保存とメモ |
| `/users/[id]` | 選手・リクルーターのプロフィール、フォロー、通報・ブロック |
| `/universities` | 大学ページ。選手は大学をフォローでき、その大学の認証済みリクルーターはフォローした選手を見られる |
| `/events` | ショーケースイベント（軽量版）。参加予定の選手を来日前に確認できる |
| `/messages` | 日英の自動翻訳（モック）つきメッセージ |
| `/onboarding` | 本人確認・保護者・所属大学の認証の手続き |
| `/guardian` | 保護者の見守り画面 |
| `/admin` | 管理画面（審査・通報・契約の登録） |
| `/dev/mailbox` | メール送信のモック（開発専用） |

画面右上の「日本語／English」で表示言語を切り替えられます。選んだ言語はアカウントに保存されます。

## 設計のポイント

### ルールはデータベース側で強制する

画面でボタンを隠すだけでなく、Supabase の行レベルセキュリティ（RLS）と関数で、データベース側でも拒否します。[supabase/migrations/](supabase/migrations/) にあります（契約済み選手への連絡ブロックは [20261210000000_player_commitments.sql](supabase/migrations/20261210000000_player_commitments.sql)）。

- **連絡解禁日**：`contact_open_date()` が「卒業予定年の2年前の6月15日」を返します。値は `app_settings` テーブルの設定値で、後から変えられます
- **送信ルール**：`can_message()` が要件の送信ルールの表をそのまま実装し、`messages` テーブルへの挿入のポリシーで使っています

  | 送信者 → 受信者 | 解禁日前 | 解禁日以降 |
  | :--- | :--- | :--- |
  | 選手 → リクルーター | 送れる | 送れる |
  | 認証済みリクルーター → 選手 | 送れない | 送れる |
  | 未認証リクルーター → 選手 | 送れない | 送れない |

- **契約済み選手への連絡ブロック**：選手が大学と正式に契約（奨学金契約への署名など）すると、管理者が `/admin` で契約を登録します（`player_commitments` テーブル。書き込みは管理者用の関数 `admin_set_commitment` / `admin_clear_commitment` だけ）。登録後は次のようになります
  - 選手のプロフィールと検索結果に「契約済み（大学名）」と表示されます
  - 契約した大学以外のリクルーターは、選手に新しいメッセージを送れません。`can_message()` が拒否するため、画面を通さない送信も失敗します。それまでのメッセージは読めます
  - 選手からの送信と、契約した大学のリクルーターとのやり取りは、これまでどおりできます
  - ダミーデータでは、吉田悠真さん（yuma.yoshida@player.test）がパシフィック・コースト大学と契約済みです

- **保護者の閲覧**：承認済みの保護者は、子どもが送受信したメッセージを読めます（読むだけで、送信はできません）
- **公開範囲**：他人は選手のテーブルを直接読めず、`player_directory` ビューを通して見ます。このビューは承認済みの選手だけを返し、学校名・地域は本人の公開設定に従って隠します
- **審査ステータスの保護**：審査ステータスの列は列単位の権限で本人が書き換えられないようにし、専用の関数と管理者だけが変更できます
- **未成年の承認**：保護者の承認が済んでいない未成年の選手は、管理者でも承認できません

### モックにしている部分

| 機能 | モックの中身 | 本物に差し替える場所 |
| :--- | :--- | :--- |
| 自動翻訳 | 「自動翻訳・モック」の印をつけて原文を返す | [src/lib/translate.ts](src/lib/translate.ts) |
| メール送信 | `mock_emails` テーブルに記録し、`/dev/mailbox` で表示 | DB 関数 `invite_guardian` など |
| 本人確認 | 書類を非公開ストレージに保存し、管理者が目視で承認する流れだけを再現 | `/admin` と審査用の関数 |

### 設計のみ（未実装）

要件で「設計のみ」としたものは、保護者の画面に予定として表示しています。

- 保護者向けのメールダイジェスト
- 18歳になったときの保護者の紐づけ解除

## 技術スタック

- Next.js 16（App Router、Turbopack）+ TypeScript（strict）+ Tailwind CSS v4
- Supabase（ローカル）：PostgreSQL、認証、ストレージ
- next-intl：日英の切り替え（URL ではなく Cookie で切り替え）

使っているライブラリと追加した理由は [DEPENDENCIES.md](DEPENDENCIES.md) にあります。

## 開発メモ

- Next.js 16 では `middleware.ts` が `proxy.ts` に名前が変わりました。セッションの更新と未ログイン時のリダイレクトは [src/proxy.ts](src/proxy.ts) にあります
- どの画面もログイン中のユーザーによって内容が変わるため、`next.config.ts` で Cache Components はオフにしています
- データベースの型は次のコマンドで作り直せます

  ```powershell
  npx supabase gen types typescript --local | Out-File -Encoding utf8 src/lib/supabase/database.types.ts
  ```
