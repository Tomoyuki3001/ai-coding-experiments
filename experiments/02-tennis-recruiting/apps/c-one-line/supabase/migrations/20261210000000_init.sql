-- =============================================================
-- Tennis Bridge 初期スキーマ
-- 日本の学生テニス選手（player）と米国大学リクルーター（recruiter）をつなぐ SNS
-- =============================================================

-- ---------- 共通 ----------
create type public.user_role as enum ('player', 'recruiter');

-- 全ユーザー共通のプロフィール
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  display_name_en text check (char_length(display_name_en) <= 80),
  bio text check (char_length(bio) <= 2000),
  created_at timestamptz not null default now()
);

-- 選手プロフィール
create table public.player_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  gender text check (gender in ('male', 'female')),
  graduation_year int check (graduation_year between 2020 and 2040),
  prefecture text check (char_length(prefecture) <= 20),
  school text check (char_length(school) <= 120),
  handedness text check (handedness in ('right', 'left')),
  backhand text check (backhand in ('one', 'two')),
  height_cm int check (height_cm between 120 and 230),
  utr numeric(4, 2) check (utr between 1 and 16.5),
  jta_ranking text check (char_length(jta_ranking) <= 120),
  itf_ranking int check (itf_ranking > 0),
  gpa numeric(3, 2) check (gpa between 0 and 5),
  english_test text check (char_length(english_test) <= 120),
  intended_major text check (char_length(intended_major) <= 120),
  video_url text check (video_url ~* '^https?://' and char_length(video_url) <= 500),
  achievements text check (char_length(achievements) <= 3000),
  -- 検索結果に出すかどうか
  is_public boolean not null default true,
  -- 未確認（verified=false）のリクルーターからの連絡を受け付けるか
  allow_unverified_contact boolean not null default false
);

-- リクルーター（大学コーチ）プロフィール
create table public.recruiter_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  university text check (char_length(university) <= 160),
  division text check (division in ('NCAA D1', 'NCAA D2', 'NCAA D3', 'NAIA', 'NJCAA')),
  team text check (team in ('men', 'women', 'both')),
  title text check (char_length(title) <= 120),
  state text check (char_length(state) <= 40),
  website text check (website ~* '^https?://' and char_length(website) <= 500),
  -- 運営が所属を確認したか。本人は変更できない（下の列権限で制御）
  verified boolean not null default false
);

-- 投稿（フィード）
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  video_url text check (video_url ~* '^https?://' and char_length(video_url) <= 500),
  created_at timestamptz not null default now()
);
create index posts_created_at_idx on public.posts (created_at desc);

-- リクルーターの「気になる選手」リスト（本人にしか見えない）
create table public.watchlist (
  recruiter_id uuid not null references public.recruiter_profiles (id) on delete cascade,
  player_id uuid not null references public.player_profiles (id) on delete cascade,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  primary key (recruiter_id, player_id)
);

-- ブロック
create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- 通報（運営のみ閲覧）
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- 会話（選手 1 人 × リクルーター 1 人）
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.player_profiles (id) on delete cascade,
  recruiter_id uuid not null references public.recruiter_profiles (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (player_id, recruiter_id)
);

-- メッセージ（原文と翻訳文を両方持つ）
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  source_lang text not null check (source_lang in ('ja', 'en')),
  translated_body text check (char_length(translated_body) <= 8000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

-- メール送信モック：実際には送らず、ここに記録するだけ
create table public.mail_outbox (
  id uuid primary key default gen_random_uuid(),
  to_user_id uuid not null references public.profiles (id) on delete cascade,
  to_email text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);

-- ---------- ヘルパー関数 ----------
create or replace function public.current_role_is(r public.user_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = r);
$$;

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

-- 選手とリクルーターが連絡を取れるか
-- ・どちらかがブロックしていれば不可
-- ・リクルーターが未確認なら、選手が allow_unverified_contact を有効にしている場合のみ可
--   （選手側から話しかける場合は常に可）
create or replace function public.can_contact(p_player uuid, p_recruiter uuid, p_initiator uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    exists (select 1 from public.player_profiles where id = p_player)
    and exists (select 1 from public.recruiter_profiles where id = p_recruiter)
    and not public.is_blocked_between(p_player, p_recruiter)
    and (
      p_initiator = p_player
      or exists (select 1 from public.recruiter_profiles where id = p_recruiter and verified)
      or exists (select 1 from public.player_profiles where id = p_player and allow_unverified_contact)
    );
$$;

create or replace function public.is_participant(p_conversation uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.conversations
    where id = p_conversation and auth.uid() in (player_id, recruiter_id)
  );
$$;

-- ---------- サインアップ時にプロフィールを作る ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_role public.user_role;
  v_name text;
begin
  v_role := coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'player')::public.user_role;
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1));

  insert into public.profiles (id, role, display_name) values (new.id, v_role, left(v_name, 80));
  if v_role = 'player' then
    insert into public.player_profiles (id) values (new.id);
  else
    insert into public.recruiter_profiles (id) values (new.id);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 新着メッセージ時：会話の更新とメール通知（モック） ----------
create or replace function public.handle_new_message()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_conv public.conversations;
  v_to uuid;
  v_email text;
  v_sender_name text;
begin
  select * into v_conv from public.conversations where id = new.conversation_id;
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;

  v_to := case when new.sender_id = v_conv.player_id then v_conv.recruiter_id else v_conv.player_id end;
  select email into v_email from auth.users where id = v_to;
  select display_name into v_sender_name from public.profiles where id = new.sender_id;

  insert into public.mail_outbox (to_user_id, to_email, subject, body)
  values (
    v_to,
    coalesce(v_email, 'unknown@example.invalid'),
    '新着メッセージ / New message from ' || coalesce(v_sender_name, ''),
    left(new.body, 200) || E'\n\n' || coalesce(left(new.translated_body, 200), '')
  );
  return new;
end;
$$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.handle_new_message();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.player_profiles enable row level security;
alter table public.recruiter_profiles enable row level security;
alter table public.posts enable row level security;
alter table public.watchlist enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.mail_outbox enable row level security;

-- 匿名ユーザーには何も見せない
revoke all on all tables in schema public from anon;

-- profiles
create policy "ログインユーザーは閲覧可" on public.profiles
  for select to authenticated using (true);
create policy "本人のみ更新可" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.profiles from authenticated;
grant update (display_name, display_name_en, bio) on public.profiles to authenticated;

-- player_profiles
create policy "公開プロフィールか本人のみ閲覧可" on public.player_profiles
  for select to authenticated using (
    is_public
    or id = auth.uid()
    -- 非公開でも、すでに会話している相手には見える
    or exists (
      select 1 from public.conversations c
      where c.player_id = player_profiles.id and c.recruiter_id = auth.uid()
    )
  );
create policy "本人のみ更新可" on public.player_profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke insert, delete on public.player_profiles from authenticated;

-- recruiter_profiles（verified は本人が変更できない）
create policy "ログインユーザーは閲覧可" on public.recruiter_profiles
  for select to authenticated using (true);
create policy "本人のみ更新可" on public.recruiter_profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.recruiter_profiles from authenticated;
grant update (university, division, team, title, state, website) on public.recruiter_profiles to authenticated;

-- posts
create policy "ログインユーザーは閲覧可" on public.posts
  for select to authenticated using (true);
create policy "本人として投稿" on public.posts
  for insert to authenticated with check (author_id = auth.uid());
create policy "本人のみ削除可" on public.posts
  for delete to authenticated using (author_id = auth.uid());
revoke update on public.posts from authenticated;

-- watchlist（リクルーター本人のみ）
create policy "本人のみ" on public.watchlist
  for all to authenticated
  using (recruiter_id = auth.uid())
  with check (recruiter_id = auth.uid() and public.current_role_is('recruiter'));

-- blocks
create policy "本人のみ" on public.blocks
  for all to authenticated
  using (blocker_id = auth.uid())
  with check (blocker_id = auth.uid());

-- reports（作成のみ。閲覧は運営が Studio で行う）
create policy "本人として通報" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
revoke select, update, delete on public.reports from authenticated;

-- conversations
create policy "参加者のみ閲覧可" on public.conversations
  for select to authenticated using (auth.uid() in (player_id, recruiter_id));
create policy "参加者が条件を満たすときのみ作成可" on public.conversations
  for insert to authenticated with check (
    created_by = auth.uid()
    and auth.uid() in (player_id, recruiter_id)
    and public.can_contact(player_id, recruiter_id, auth.uid())
  );
revoke update, delete on public.conversations from authenticated;

-- messages
create policy "参加者のみ閲覧可" on public.messages
  for select to authenticated using (public.is_participant(conversation_id));
create policy "参加者のみ送信可（ブロック時は不可）" on public.messages
  for insert to authenticated with check (
    sender_id = auth.uid()
    and read_at is null
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and auth.uid() in (c.player_id, c.recruiter_id)
        and not public.is_blocked_between(c.player_id, c.recruiter_id)
    )
  );
create policy "受信者のみ既読にできる" on public.messages
  for update to authenticated
  using (public.is_participant(conversation_id) and sender_id <> auth.uid())
  with check (public.is_participant(conversation_id) and sender_id <> auth.uid());
revoke update, delete on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- mail_outbox（本人宛のみ閲覧可。作成はトリガーのみ）
create policy "本人宛のみ閲覧可" on public.mail_outbox
  for select to authenticated using (to_user_id = auth.uid());
revoke insert, update, delete on public.mail_outbox from authenticated;

-- ---------- Realtime（メッセージのリアルタイム受信） ----------
alter publication supabase_realtime add table public.messages;
