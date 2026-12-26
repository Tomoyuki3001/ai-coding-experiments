-- =====================================================================
-- 公開デモ用の制限
--   デモのアカウントは誰でも使えるので、「ログインした人は悪意があるかもしれない」
--   という前提で、許す書き込みだけを数えて残す。画面ではなく DB で止める。
--
--   許すもの
--     1. 用意した文（demo_phrases）をメッセージとして送る
--     2. 会話を始める（連絡解禁日などの判定は元の RLS のまま）
--     3. ウォッチリストに入れる・外す（メモは書けない）
-- =====================================================================

-- ---------- 1. 書き込みの権限をすべて外す ----------
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;

-- 書き込みをする関数と、受信箱・招待を読む関数も呼べなくする
revoke execute on function
  public.submit_identity_document(text),
  public.invite_guardian(text, text),
  public.get_guardian_invitation(text),
  public.admin_review_player(uuid, boolean),
  public.admin_review_recruiter(uuid, boolean),
  public.admin_set_commitment(uuid, uuid, date),
  public.admin_clear_commitment(uuid),
  public.dev_list_mock_emails()
from anon, authenticated, public;

-- 身分証のアップロードと閲覧を止める
drop policy "upload own identity document" on storage.objects;
drop policy "read own identity document" on storage.objects;
drop policy "admin reads identity documents" on storage.objects;

-- ---------- 2. 送れる文 ----------
create table public.demo_phrases (
  body text primary key,
  lang public.ui_locale not null,
  translated_body text not null,
  sender_role public.user_role not null,
  sort smallint not null
);
alter table public.demo_phrases enable row level security;
revoke all on public.demo_phrases from anon, authenticated;
grant select on public.demo_phrases to authenticated;
create policy "phrases readable" on public.demo_phrases for select to authenticated using (true);

insert into public.demo_phrases (sender_role, sort, lang, body, translated_body) values
('recruiter', 1, 'en', 'Hi! I enjoyed watching your match video. Are you interested in our program?',
 '[日本語訳（モック）] こんにちは！試合の動画を楽しく拝見しました。私たちのチームに興味はありますか？'),
('recruiter', 2, 'en', 'Could we set up a video call with you and your family?',
 '[日本語訳（モック）] ご家族も一緒に、ビデオ通話でお話しできますか？'),
('recruiter', 3, 'en', 'I will be at the spring showcase. I look forward to seeing you play!',
 '[日本語訳（モック）] 春のショーケースに行きます。プレーを見るのを楽しみにしています！'),
('player', 1, 'ja', 'はじめまして。御校のテニス部に興味があります。',
 '[English (mock translation)] Nice to meet you. I am interested in your tennis program.'),
('player', 2, 'ja', '春のショーケースに参加します。ぜひプレーを見てください。',
 '[English (mock translation)] I will play at the spring showcase. I hope you can watch me.'),
('player', 3, 'ja', '入学に必要な英語のスコアを教えてください。',
 '[English (mock translation)] Could you tell me the English score I need for admission?');

-- 送信者・言語・翻訳・日時は DB が決める。API から直接呼ばれても、好きな文は入らない
create function public.demo_enforce_phrase()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  p public.demo_phrases;
begin
  if current_user <> 'authenticated' then
    return new; -- 見本データを入れるとき（postgres）はそのまま通す
  end if;
  select d.* into p from public.demo_phrases d
    where d.body = new.body and d.sender_role = public.current_user_role();
  if p.body is null then
    raise exception 'the public demo only accepts preset messages' using errcode = '42501';
  end if;
  new.body_lang := p.lang;
  new.translated_body := p.translated_body;
  return new;
end;
$$;
-- 言語は上の関数が必ず入れ直すので、API では省けるようにする
alter table public.messages alter column body_lang set default 'ja';
create trigger demo_enforce_phrase before insert on public.messages
  for each row execute function public.demo_enforce_phrase();

-- 1つの会話に残す「用意した文」は新しい6件まで（連打されても増え続けない）
create function public.demo_trim_messages()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.messages m
  where m.id in (
    select x.id from public.messages x
    where x.conversation_id = new.conversation_id
      and x.body in (select d.body from public.demo_phrases d)
    order by x.created_at desc, x.id
    offset 6
  );
  return null;
end;
$$;
create trigger demo_trim_messages after insert on public.messages
  for each row execute function public.demo_trim_messages();
revoke all on function public.demo_enforce_phrase(), public.demo_trim_messages() from anon, authenticated, public;

-- ---------- 3. 許す書き込みだけを、列を限って戻す ----------
grant insert (conversation_id, body) on public.messages to authenticated;
grant insert (player_id, recruiter_id) on public.conversations to authenticated;
grant insert (recruiter_id, player_id) on public.watchlist_items to authenticated;
grant delete on public.watchlist_items to authenticated;

-- ---------- 4. 共有アカウントを守る ----------
-- 認証サーバー（supabase_auth_admin）からの、新規登録と、
-- パスワード・メール・電話番号・利用者データの変更を止める。ログインだけできる
create function public.demo_lock_accounts()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_user <> 'supabase_auth_admin' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    raise exception 'sign-up is disabled in the public demo';
  end if;
  if new.encrypted_password is distinct from old.encrypted_password
     or new.email is distinct from old.email
     or new.phone is distinct from old.phone
     or new.email_change is distinct from old.email_change
     or new.phone_change is distinct from old.phone_change
     or new.raw_user_meta_data is distinct from old.raw_user_meta_data then
    raise exception 'demo accounts cannot be changed';
  end if;
  return new;
end;
$$;
revoke all on function public.demo_lock_accounts() from anon, authenticated, public;
create trigger demo_lock_accounts before insert or update on auth.users
  for each row execute function public.demo_lock_accounts();
