# 公開デモ — Court Bridge

**https://court-bridge-demo.vercel.app**

実験02で条件A（要件定義＋人のチェック）の AI が作ったアプリを、誰でも試せる形にしたものです。
実験の記録は [`../apps/a-human-check`](../apps/a-human-check) にあり、そちらは手を加えていません。

> 大学・人物・イベントはすべて架空です。翻訳はモックです。連絡のルールは簡略化したもので、規則の助言ではありません。

## 元のアプリとの違い

アカウントを共有して誰でも使えるようにするため、できることを絞っています。画面だけでなく DB の権限で止めています
（[`supabase/migrations/20261226000001_public_demo.sql`](supabase/migrations/20261226000001_public_demo.sql)）。

| | 公開デモ |
| :--- | :--- |
| 入り方 | 5つの立場から選ぶ（コーチ、未認証のコーチ、16歳の選手、18歳の選手、保護者）。登録は不要 |
| 残した書き込み | 用意した文の送信、会話の開始、ウォッチリストの出し入れ |
| 止めたもの | 新規登録、身分証の提出、投稿、自由な文、プロフィールの編集、フォロー、通報、ブロック、管理者の画面、モック受信箱 |
| 共有アカウント | パスワード・メール・利用者データの変更を DB が拒否する |
| 会話 | 用意した文は、1つの会話につき新しい6件だけ残る |

連絡解禁日、保護者の閲覧、未認証コーチの制限などの判定は、元のアプリのままです。

デモのアカウントのパスワードはコードに書いてあります。誰でも使える前提の値で、秘密ではありません。

## ローカルで動かす

Node.js 20 以上と Docker が必要です。

```powershell
npm ci
npm run db:start
npm run dev
```

別のターミナルで守りを確かめます。来た人と同じ入口（API）から、書き込みや乗っ取りを試すテストです。

```powershell
npm run test:demo
```

## 公開する

DB は Supabase（無料プラン）、画面は Vercel に置きます。

### 1. Supabase

1. プロジェクトを作る。DB のパスワードはパスワードマネージャーに保存し、チャットやコードには書かない
2. このフォルダで、ログイン・接続・反映をする

   ```powershell
   npx supabase login
   npx supabase link --project-ref <プロジェクトのID>
   npx supabase db push --remote --include-seed
   ```

   `--remote` がないと、公開先ではなくローカルの DB に反映される

3. 管理画面の Authentication の設定で、**新規登録を無効**にする。DB でも止めているので、二重の守りになる

### 2. Vercel

1. このリポジトリを取り込み、Root Directory を `experiments/02-tennis-recruiting/demo` にする
2. 環境変数を2つ設定する。値は Supabase の Project URL と Publishable key で、どちらもブラウザに見える前提のもの
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. **secret key や service_role key は設定しない。** DB の守りを素通りする鍵で、このアプリでは使わない

### 3. 公開した後

公開先の URL とキーを環境変数に入れて `npm run test:demo` を実行し、公開先でも守りが効いていることを確かめます。

無料プランの Supabase は、1週間ほどアクセスが少ないと一時停止します。止まったら管理画面から再開します。
