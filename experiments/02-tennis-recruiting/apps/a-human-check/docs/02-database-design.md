# データベース設計案（02-database-design）

状態：**案（確認ポイント(1)・確認待ち）**　作成：2026-12-07

Supabase（ローカル）の PostgreSQL を使う。認証は Supabase Auth（メール＋パスワード）。ファイルは Supabase Storage（ローカル）。
権限の制御は **画面だけでなく RLS（行レベルセキュリティ）で必ずデータベース側でも行う**。全テーブルで RLS を有効にする。

---

## 1. 設計の基本方針

| 方針 | 内容 |
| :--- | :--- |
| ロール | `profiles.role` に `player` / `guardian` / `recruiter` / `admin` の4種類。1アカウント1ロール |
| 判定関数に集約 | 「認証済みリクルーターか」「未成年か」「解禁日を過ぎたか」などは `SECURITY DEFINER` の SQL 関数にまとめ、RLS からはそれを呼ぶ。ルールの変更点を1か所にする |
| 公開範囲（列単位） | RLS は行単位なので、学校名・地域などの列の出し分けは **公開用ビュー** `player_directory` で行う。他人は元テーブルを直接読めず、ビュー経由でのみ読む |
| ルールは設定値 | 解禁日のルール（卒業予定年の何年前の何月何日か）は `app_settings` に持ち、管理画面から変えられる |
| モック | 本人確認の審査は管理画面から承認。保護者招待などのアプリからのメールは `mock_emails` テーブルに書き込み、開発用の受信箱画面で見る。翻訳はアプリ側のモック関数で作り、`messages.translated_body` に保存 |
| 時刻 | すべて `timestamptz`。解禁日の判定は日本時間ではなく DB の `now()`（UTC）で行う（簡略化） |

---

## 2. ER 図（概要）

```mermaid
erDiagram
  auth_users ||--|| profiles : "1:1"
  profiles ||--o| players : "role=player"
  profiles ||--o| recruiters : "role=recruiter"
  universities ||--o{ recruiters : "所属"
  players ||--o{ player_results : "戦績"
  players ||--o{ guardian_invitations : "保護者招待"
  players ||--o{ guardian_links : ""
  profiles ||--o{ guardian_links : "保護者"
  profiles ||--o{ identity_documents : "身分証"
  profiles ||--o{ posts : "投稿"
  profiles ||--o{ follows : "フォロー"
  players ||--o{ university_follows : ""
  universities ||--o{ university_follows : ""
  recruiters ||--o{ watchlist_items : ""
  players ||--o{ watchlist_items : ""
  events ||--o{ event_participants : ""
  players ||--o{ event_participants : ""
  events ||--o{ event_saved_players : ""
  players ||--o{ conversations : ""
  recruiters ||--o{ conversations : ""
  conversations ||--o{ messages : ""
  profiles ||--o{ blocks : ""
  profiles ||--o{ reports : ""
```

---

## 3. 列挙型（enum）

| 型 | 値 |
| :--- | :--- |
| `user_role` | `player`, `guardian`, `recruiter`, `admin` |
| `verification_status` | `draft`（書類未提出）, `pending_guardian`（保護者の対応待ち）, `under_review`（審査中）, `approved`（承認済み）, `rejected`（差し戻し） |
| `school_level` | `junior_high`, `high_school`, `university` |
| `handedness` | `right`, `left` |
| `play_style` | `aggressive_baseliner`, `counter_puncher`, `all_court`, `serve_and_volley` |
| `ui_locale` | `ja`, `en` |
| `report_status` | `open`, `resolved`, `dismissed` |

---

## 4. テーブル一覧

### 4.1 アカウント・プロフィール

**profiles**（全ロール共通。`auth.users` と1対1。サインアップ時にトリガーで作成）

| 列 | 型 | 説明 |
| :--- | :--- | :--- |
| id | uuid PK, FK→auth.users | |
| role | user_role | 登録時に決まり、本人は変更不可 |
| display_name | text | |
| locale | ui_locale | 表示言語・保護者ダイジェストの言語 |
| avatar_url | text null | |
| created_at | timestamptz | |

**players**（選手の詳細。`profiles.id` と1対1）

| 列 | 型 | 説明 |
| :--- | :--- | :--- |
| profile_id | uuid PK, FK→profiles | |
| name_ja / name_en | text | |
| birth_date | date | 未成年判定に使う。**他人には非公開** |
| school_level | school_level | |
| grade | smallint | 日本の学年（例：高2なら 2） |
| grad_year | smallint | **高校の卒業（予定）年**。解禁日・検索に使う。大学生は過去の年になる |
| school_name | text | 公開範囲で隠せる |
| region | text | 都道府県。公開範囲で隠せる |
| handedness | handedness | |
| play_style | play_style | |
| utr | numeric(4,2) null | |
| jta_rank | int null | |
| gpa | numeric(3,2) null | 学業成績（評定平均を4段階換算した値） |
| toefl_ibt / ielts / eiken | int / numeric / text null | 英語スコア |
| bio_ja / bio_en | text | |
| video_urls | text[] | プレー動画（YouTube 等の URL。アップロードはしない） |
| show_school / show_region / show_academics / show_birth_year | boolean | 公開範囲の設定 |
| verification_status | verification_status | 本人確認・保護者承認の進み具合 |
| committed_university_id | uuid null → universities | 正式に契約した大学（null なら未契約）。**本人は変更できず、管理者が `admin_set_commitment` で登録**（2026-12-10 追加。旧 `is_committed` を置き換え） |
| committed_on | date null | 契約（奨学金契約への署名など）の日付。`committed_university_id` と同時に入る（CHECK 制約） |
| committed_recorded_by | uuid null → profiles | 登録した管理者 |
| updated_at | timestamptz | |

**player_results**（戦績）：id, player_id, tournament_name, held_on (date), category（例：U18 男子シングルス）, result（例：ベスト8）

**recruiters**

| 列 | 型 | 説明 |
| :--- | :--- | :--- |
| profile_id | uuid PK, FK→profiles | |
| university_id | uuid FK→universities | |
| title | text | Head Coach など |
| official_email | text | 登録メール。`universities.email_domains` のどれかに一致しないと登録不可（トリガーで検査） |
| verification_status | verification_status | `under_review` → 管理者が `approved` |
| verified_at | timestamptz null | |

**universities**：id, name, name_ja, division（NCAA D1 など）, conference, state, city, email_domains text[], website, description_en, description_ja, logo_url, roster_needs（求めている選手像の自由記述）

> ダミーの大学は **架空の大学名** にする（実在大学の名前でリクルーターを名乗るデータを避けるため）。

### 4.2 未成年保護・本人確認

**identity_documents**（身分証。ファイル本体は Storage の非公開バケット `identity-documents` の `{user_id}/...` に置く）：id, owner_id, storage_path, uploaded_at, status（`under_review`/`approved`/`rejected`）, reviewed_by, reviewed_at

**guardian_invitations**：id, player_id, guardian_email, token（ランダム・一意）, status（`sent`/`accepted`/`expired`）, created_at, accepted_at, accepted_by

**guardian_links**：player_id, guardian_id, linked_at, released_at（18歳での解除。**設計のみ**、列だけ用意）。PK(player_id, guardian_id)

**mock_emails**（モックの送信メール）：id, to_email, subject, body, related_url, created_at。アプリから送るメール（保護者招待、承認通知）はここに入る

**app_settings**：key text PK, value jsonb

| key | 既定値 | 用途 |
| :--- | :--- | :--- |
| `contact_open_rule` | `{"years_before_grad": 2, "month": 6, "day": 15}` | 解禁日 ＝ make_date(grad_year − 2, 6, 15) |
| `adult_age` | `18` | 未成年判定 |

### 4.3 SNS 機能

| テーブル | 主な列 | 説明 |
| :--- | :--- | :--- |
| posts | id, author_id, body, lang, video_url, created_at | 近況投稿。選手・リクルーターが投稿できる |
| follows | follower_id, followee_id, created_at | プロフィール同士のフォロー。タイムラインの元 |
| university_follows | player_id, university_id | 選手が興味のある大学をフォロー |
| watchlist_items | recruiter_id, player_id, note, created_at | リクルーターのウォッチリスト（本人以外不可視） |
| events | id, title, organizer_name, starts_at, ends_at, venue, city, description_ja, description_en, created_by | ショーケースイベント。どの主催者でも同じ形 |
| event_participants | event_id, player_id, created_at | 選手が「参加予定」を自分で表明 |
| event_saved_players | event_id, recruiter_id, player_id | リクルーターがイベント内で「気になる」に保存 |
| conversations | id, player_id, recruiter_id, created_at, last_message_at | 1対1の会話。**選手とリクルーターの間のみ**（下記「確認したい点」参照）。UNIQUE(player_id, recruiter_id) |
| messages | id, conversation_id, sender_id, body, body_lang, translated_body, created_at | 翻訳結果も保存 |
| blocks | blocker_id, blocked_id, created_at | ブロック |
| reports | id, reporter_id, target_type（profile/post/message）, target_id, reason, status, created_at | 通報 |

### 4.4 設計のみ（実装は後回し）

| テーブル | 主な列 | 用途 |
| :--- | :--- | :--- |
| guardian_digest_settings | guardian_id, frequency（daily/weekly、既定 weekly）, last_sent_at | 保護者向けメールダイジェスト。即時通知はオフにできないので列を持たない |
| guardian_digest_log | id, guardian_id, period_from, period_to, sent_at, summary | 送信記録・次回集計の起点 |

---

## 5. 判定関数（RLS から呼ぶ）

すべて `SECURITY DEFINER`、`search_path` を固定する。

| 関数 | 中身 |
| :--- | :--- |
| `current_role()` | ログイン中ユーザーの `profiles.role` |
| `is_admin()` | role = admin |
| `is_verified_recruiter(uid)` | recruiters.verification_status = `approved` |
| `is_minor(player_id)` | birth_date から計算した年齢 < `adult_age` |
| `contact_open_date(player_id)` | `make_date(grad_year - years_before_grad, month, day)`（app_settings を参照） |
| `is_guardian_of(player_id)` | guardian_links に解除されていない行がある |
| `is_blocked_between(a, b)` | どちらかがどちらかをブロックしている |
| `is_committed_elsewhere(recruiter_id, player_id)` | 選手が契約済みで、契約先がリクルーターの所属大学と違う |
| `can_recruiter_contact(recruiter_id, player_id)` | ① 認証済みリクルーター ② `now() >= contact_open_date(player)` ③ 選手が承認済み ④ ブロック関係なし ⑤ `not is_committed_elsewhere(...)`（契約先の大学のリクルーターは引き続き可） |
| `admin_set_commitment(player_id, university_id, signed_on)` / `admin_clear_commitment(player_id)` | 管理者のみ。承認済みの選手について契約を登録・取り消す。登録時は選手と保護者にモックメール |

**送信ルール（要件の表をそのまま関数化）**

| 送信者 → 受信者 | 解禁日前 | 解禁日以降 |
| :--- | :--- | :--- |
| 選手 → リクルーター | 送れる | 送れる |
| 認証済みリクルーター → 選手 | 送れない（返信も不可） | 送れる |
| 認証済みリクルーター → **他校と契約済み**の選手 | 送れない | 送れない（既存の会話への返信も不可。過去のやり取りは読める） |
| 契約先の大学のリクルーター → 契約済みの選手 | 送れない | 送れる |
| 未認証リクルーター → 選手 | 送れない | 送れない |

> 要件では「未認証 → **未成年**は不可」とあるが、「所属大学の認証が承認済みになると選手にメッセージを送れる」とも書かれているため、**未認証リクルーターは成人の選手にも送れない**ことにする（より安全な側）。

---

## 6. RLS ポリシー一覧

凡例：S=SELECT, I=INSERT, U=UPDATE, D=DELETE。admin は審査・通報対応のため主要テーブルを S/U できる（表では省略した箇所あり）。

| テーブル | 誰が | 操作 | 条件 |
| :--- | :--- | :--- | :--- |
| profiles | ログイン中の全員 | S | 全件（表示名・ロール・アバターのみの情報なので可） |
| profiles | 本人 | U | `id = auth.uid()`。role は変更不可（トリガーで拒否） |
| players | 本人 | S/U | `profile_id = auth.uid()`。`verification_status` は本人が `approved` に変えられない（トリガーで拒否） |
| players | 保護者 | S | `is_guardian_of(profile_id)` |
| players | admin | S/U | `is_admin()` |
| players（他人） | — | — | **元テーブルは読めない**。公開ビュー `player_directory` を使う |
| player_directory（ビュー） | ログイン中の全員 | S | `verification_status = 'approved'` の選手だけを返す。`show_school = false` なら school_name を NULL にするなど公開範囲を反映。birth_date は返さず、代わりに `is_minor` と `contact_open_date` を返す。ブロック関係の相手は返さない |
| player_results | 全員 | S | 選手が承認済み、または本人・保護者 |
| player_results | 本人 | I/U/D | `player_id = auth.uid()` |
| recruiters | ログイン中の全員 | S | 全件（所属大学と認証状態は公開情報） |
| recruiters | 本人 | U | title のみ。`verification_status` は本人が変えられない |
| universities | 全員 | S | 全件 |
| universities | 所属の認証済みリクルーター | U | `is_verified_recruiter(auth.uid())` かつ所属大学 |
| identity_documents | 本人 | S/I | `owner_id = auth.uid()` |
| identity_documents | admin | S/U | 審査 |
| storage `identity-documents` | 本人 | I/S | パスの先頭フォルダが `auth.uid()` |
| storage `identity-documents` | admin | S | |
| guardian_invitations | 選手本人 | S/I | `player_id = auth.uid()` |
| guardian_invitations | — | — | 招待の受諾はトークンを使う `accept_guardian_invitation(token)` 関数（SECURITY DEFINER）経由のみ |
| guardian_links | 選手本人・保護者本人 | S | 自分が含まれる行 |
| guardian_links | — | I | 上記の受諾関数のみが作成 |
| mock_emails | admin | S | 開発用受信箱。招待を受ける保護者はまだアカウントがないため、受信箱画面は**開発環境限定**で表示する |
| app_settings | 全員 | S | |
| app_settings | admin | U | |
| posts | ログイン中の全員 | S | 投稿者が承認済み（選手）または任意のリクルーター、かつブロック関係なし |
| posts | 本人 | I/D | `author_id = auth.uid()`。選手は承認済みのときだけ投稿可 |
| follows / university_follows | 本人 | S/I/D | 自分が follower の行。follows の S は全員（フォロワー数表示のため） |
| watchlist_items | リクルーター本人 | S/I/U/D | `recruiter_id = auth.uid()`。**選手からは見えない** |
| events | 全員 | S | |
| events | 認証済みリクルーター・admin | I/U | 主催者情報の登録（どの団体でも同じ形） |
| event_participants | 全員 | S | 承認済み選手のみ表示 |
| event_participants | 選手本人 | I/D | `player_id = auth.uid()` |
| event_saved_players | リクルーター本人 | S/I/D | `recruiter_id = auth.uid()` |
| conversations | 当事者 | S | `player_id = auth.uid() OR recruiter_id = auth.uid()` |
| conversations | 保護者 | S | `is_guardian_of(player_id)` |
| conversations | 選手 | I | `player_id = auth.uid()`、相手がリクルーター、ブロックなし |
| conversations | リクルーター | I | `recruiter_id = auth.uid() AND can_recruiter_contact(auth.uid(), player_id)` |
| **messages** | 当事者・保護者 | S | 会話の当事者、または `is_guardian_of(会話の player_id)` |
| **messages** | 選手 | I | `sender_id = auth.uid()`、自分の会話、ブロックなし |
| **messages** | リクルーター | I | `sender_id = auth.uid()`、自分の会話、**`can_recruiter_contact(auth.uid(), 会話の player_id)`** |
| messages | 全員 | U/D | 不可（保護者の見守りのため、送信後の編集・削除を認めない） |
| messages | 保護者 | I | **不可**（閲覧のみ） |
| blocks | 本人 | S/I/D | `blocker_id = auth.uid()` |
| reports | 本人 | I | `reporter_id = auth.uid()` |
| reports | 本人 | S | 自分の通報 |
| reports | admin | S/U | |

**messages の INSERT ポリシー（イメージ）**

```sql
create policy "recruiter can send only when allowed" on messages
for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from conversations c
    where c.id = conversation_id
      and (
        (c.player_id = auth.uid() and not is_blocked_between(c.player_id, c.recruiter_id))
        or
        (c.recruiter_id = auth.uid() and can_recruiter_contact(auth.uid(), c.player_id))
      )
  )
);
```

---

## 7. 状態の遷移

**選手の `verification_status`**

```mermaid
stateDiagram-v2
  [*] --> draft : アカウント作成
  draft --> pending_guardian : 身分証を提出（18歳未満）
  draft --> under_review : 身分証を提出（18歳以上）
  pending_guardian --> under_review : 保護者が登録し身分証を提出
  under_review --> approved : 管理者が承認（モック）
  under_review --> rejected : 管理者が差し戻し
  rejected --> under_review : 再提出
  approved --> [*]
```

`approved` になると `player_directory` に出る＝リクルーターの検索に表示される。

**リクルーターの `verification_status`**：登録時（公式メールのドメイン一致を確認済み）に `under_review` → 管理者が `approved`。承認されるまでメッセージは送れず、検索・ウォッチリストは使える。

---

## 8. ダミーデータ（seed）

- 架空の大学 8 校程度（D1/D2/D3、各州）
- 選手 30 人程度：卒業予定年 2027〜2030 を混ぜ、**解禁日前と解禁日後の両方**が見える状態にする。未成年・成人、審査中・承認済みも混ぜる
- リクルーター：認証済み・審査中の両方
- 保護者：未成年選手に紐づけ
- イベント 3 件、投稿、会話とメッセージ、管理者アカウント 1 件
- デモ用のログイン情報は `supabase/seed.sql` と README に記載（ローカル専用のテスト値）

---

## 9. 確認したい点

1. **メッセージの範囲**：MVP では「選手 ⇔ リクルーター」の1対1だけにする案。選手同士・リクルーター同士のメッセージは作らない（未成年保護の制御を単純にするため）。よいか
2. **保護者は閲覧のみ**：保護者はメッセージを送れない案。よいか
3. **未認証リクルーターは成人選手にも送れない**（5章の注）。よいか
4. **大学生選手の解禁日**：`grad_year` を「高校の卒業年」に統一するため、大学生は自然に解禁済みになる。よいか
5. **ダミーの大学は架空名**にする。よいか
