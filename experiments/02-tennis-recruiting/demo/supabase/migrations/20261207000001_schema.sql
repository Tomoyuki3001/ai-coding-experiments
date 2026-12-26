-- =====================================================================
-- 日米テニスリクルーティングSNS：スキーマ
-- 設計書：docs/02-database-design.md
-- =====================================================================

-- ---------- 列挙型 ----------
create type public.user_role as enum ('player', 'guardian', 'recruiter', 'admin');
create type public.verification_status as enum ('draft', 'pending_guardian', 'under_review', 'approved', 'rejected');
create type public.school_level as enum ('junior_high', 'high_school', 'university');
create type public.handedness as enum ('right', 'left');
create type public.play_style as enum ('aggressive_baseliner', 'counter_puncher', 'all_court', 'serve_and_volley');
create type public.ui_locale as enum ('ja', 'en');
create type public.report_status as enum ('open', 'resolved', 'dismissed');
create type public.report_target as enum ('profile', 'post', 'message');
create type public.invitation_status as enum ('sent', 'accepted', 'expired');

-- ---------- 設定値 ----------
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (key, value) values
  ('contact_open_rule', '{"years_before_grad": 2, "month": 6, "day": 15}'),
  ('adult_age', '18');

-- ---------- アカウント ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  locale public.ui_locale not null default 'ja',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_ja text,
  division text not null,
  conference text,
  state text not null,
  city text,
  email_domains text[] not null check (cardinality(email_domains) > 0),
  website text,
  description_en text,
  description_ja text,
  roster_needs text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table public.players (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  name_ja text not null,
  name_en text not null,
  birth_date date not null,
  school_level public.school_level not null,
  grade smallint not null check (grade between 1 and 4),
  grad_year smallint not null check (grad_year between 2000 and 2100),
  school_name text,
  region text,
  handedness public.handedness,
  play_style public.play_style,
  utr numeric(4, 2) check (utr between 1 and 16.5),
  jta_rank integer check (jta_rank > 0),
  gpa numeric(3, 2) check (gpa between 0 and 4),
  toefl_ibt integer check (toefl_ibt between 0 and 120),
  ielts numeric(2, 1) check (ielts between 0 and 9),
  eiken text,
  bio_ja text,
  bio_en text,
  video_urls text[] not null default '{}',
  show_school boolean not null default false,
  show_region boolean not null default true,
  show_academics boolean not null default true,
  show_birth_year boolean not null default false,
  verification_status public.verification_status not null default 'draft',
  verified_at timestamptz,
  is_committed boolean not null default false, -- 設計のみ（契約済み選手への連絡ブロック）
  updated_at timestamptz not null default now()
);

create index players_search_idx on public.players (verification_status, grad_year, utr);

create table public.player_results (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (profile_id) on delete cascade,
  tournament_name text not null,
  held_on date not null,
  category text,
  result text not null,
  created_at timestamptz not null default now()
);

create table public.recruiters (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  university_id uuid not null references public.universities (id),
  title text not null default 'Coach',
  official_email text not null unique,
  verification_status public.verification_status not null default 'under_review',
  verified_at timestamptz
);

-- ---------- 未成年保護・本人確認 ----------
create table public.identity_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  status public.verification_status not null default 'under_review',
  uploaded_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz
);

create table public.guardian_invitations (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (profile_id) on delete cascade,
  guardian_email text not null,
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  status public.invitation_status not null default 'sent',
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  accepted_by uuid references public.profiles (id)
);

create table public.guardian_links (
  player_id uuid not null references public.players (profile_id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  linked_at timestamptz not null default now(),
  released_at timestamptz, -- 設計のみ（18歳での紐づけ解除）
  primary key (player_id, guardian_id)
);

create table public.mock_emails (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  subject text not null,
  body text not null,
  related_url text,
  created_at timestamptz not null default now()
);

-- ---------- SNS ----------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  lang public.ui_locale not null default 'ja',
  video_url text,
  created_at timestamptz not null default now()
);
create index posts_author_idx on public.posts (author_id, created_at desc);

create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table public.university_follows (
  player_id uuid not null references public.players (profile_id) on delete cascade,
  university_id uuid not null references public.universities (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, university_id)
);

create table public.watchlist_items (
  recruiter_id uuid not null references public.recruiters (profile_id) on delete cascade,
  player_id uuid not null references public.players (profile_id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  primary key (recruiter_id, player_id)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organizer_name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  venue text not null,
  city text not null,
  description_ja text,
  description_en text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  check (ends_at >= starts_at)
);

create table public.event_participants (
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.players (profile_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, player_id)
);

create table public.event_saved_players (
  event_id uuid not null references public.events (id) on delete cascade,
  recruiter_id uuid not null references public.recruiters (profile_id) on delete cascade,
  player_id uuid not null references public.players (profile_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, recruiter_id, player_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (profile_id) on delete cascade,
  recruiter_id uuid not null references public.recruiters (profile_id) on delete cascade,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  unique (player_id, recruiter_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles (id),
  body text not null check (char_length(body) between 1 and 4000),
  body_lang public.ui_locale not null,
  translated_body text,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  target_type public.report_target not null,
  target_id uuid not null,
  reason text not null check (char_length(reason) between 1 and 1000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
