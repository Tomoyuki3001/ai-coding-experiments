-- =====================================================================
-- 日米テニスリクルーティングSNS：初期スキーマ
--
-- 方針
--   * 権限の判定はすべてデータベース側（RLS とセキュリティ定義関数）で行う。
--     画面でボタンを隠すのは補助で、正本はここ。
--   * 審査ステータスなど「本人が書き換えてはいけない列」は、列単位の権限で
--     更新できないようにし、専用の関数（RPC）経由でだけ変えられるようにする。
--   * 本人確認・保護者認証・メール送信はモック。画面とステータスの遷移だけ再現する。
-- =====================================================================

-- ---------------------------------------------------------------------
-- 列挙型
-- ---------------------------------------------------------------------
create type public.user_role as enum ('player', 'recruiter', 'parent', 'admin');

-- unsubmitted: 未提出 / under_review: 審査中 / approved: 承認済み / rejected: 却下
create type public.verification_status as enum ('unsubmitted', 'under_review', 'approved', 'rejected');

-- ---------------------------------------------------------------------
-- 設定値（連絡解禁日のルールなど）
-- ---------------------------------------------------------------------
create table public.app_settings (
  id int primary key default 1 check (id = 1),
  -- 解禁日 = 卒業予定年 - contact_years_before_grad 年の contact_month 月 contact_day 日
  contact_years_before_grad int not null default 2,
  contact_month int not null default 6 check (contact_month between 1 and 12),
  contact_day int not null default 15 check (contact_day between 1 and 31),
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id) values (1);

-- ---------------------------------------------------------------------
-- プロフィール（全ユーザー共通）
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  locale text not null default 'ja' check (locale in ('ja', 'en')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 大学
-- ---------------------------------------------------------------------
create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_ja text,
  division text not null default 'NCAA D1',
  state text,
  city text,
  -- リクルーターの公式メールアドレスのドメイン（モックの所属確認に使う）
  email_domain text not null unique,
  website text,
  description_en text,
  description_ja text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 選手
-- ---------------------------------------------------------------------
create table public.players (
  id uuid primary key references public.profiles (id) on delete cascade,
  name_ja text,
  name_en text,
  gender text check (gender in ('male', 'female')),
  birth_date date not null,
  grad_year int not null check (grad_year between 2020 and 2040),
  school_level text not null default 'high_school' check (school_level in ('high_school', 'university')),
  school_name text,
  region text,
  -- 公開範囲の設定
  show_school boolean not null default false,
  show_region boolean not null default true,
  handedness text check (handedness in ('right', 'left')),
  play_style text check (play_style in ('aggressive_baseliner', 'counter_puncher', 'all_court', 'serve_and_volley')),
  utr numeric(4, 2) check (utr between 1 and 16.5),
  jta_rank int check (jta_rank > 0),
  gpa numeric(3, 2) check (gpa between 0 and 5),
  toefl int check (toefl between 0 and 120),
  eiken text,
  results text,
  video_url text,
  bio text,
  -- 本人確認（モック）
  verification_status public.verification_status not null default 'unsubmitted',
  id_document_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index players_search_idx on public.players (verification_status, grad_year, utr);

-- ---------------------------------------------------------------------
-- リクルーター
-- ---------------------------------------------------------------------
create table public.recruiters (
  id uuid primary key references public.profiles (id) on delete cascade,
  university_id uuid references public.universities (id),
  official_email text,
  title text,
  verification_status public.verification_status not null default 'unsubmitted',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 保護者の紐づけ
-- ---------------------------------------------------------------------
create table public.guardian_links (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (id) on delete cascade,
  guardian_email text not null,
  guardian_id uuid references public.profiles (id) on delete set null,
  invite_token uuid not null unique default gen_random_uuid(),
  status public.verification_status not null default 'unsubmitted',
  id_document_path text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  unique (player_id)
);

-- ---------------------------------------------------------------------
-- 投稿・フォロー
-- ---------------------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  video_url text,
  created_at timestamptz not null default now()
);
create index posts_created_idx on public.posts (created_at desc);

create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table public.university_follows (
  player_id uuid not null references public.players (id) on delete cascade,
  university_id uuid not null references public.universities (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, university_id)
);

-- ---------------------------------------------------------------------
-- ウォッチリスト（リクルーターが気になる選手を保存）
-- ---------------------------------------------------------------------
create table public.watchlist (
  recruiter_id uuid not null references public.recruiters (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  event_id uuid,
  note text,
  created_at timestamptz not null default now(),
  primary key (recruiter_id, player_id)
);

-- ---------------------------------------------------------------------
-- ショーケースイベント（軽量版）
-- ---------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organizer text not null,
  venue text not null,
  city text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  description text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.watchlist
  add constraint watchlist_event_fk foreign key (event_id) references public.events (id) on delete set null;

create table public.event_participants (
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, player_id)
);

-- ---------------------------------------------------------------------
-- メッセージ
-- ---------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  source_locale text not null check (source_locale in ('ja', 'en')),
  -- 自動翻訳（モック）の結果
  translated_body text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id)
);
create index messages_pair_idx on public.messages (sender_id, recipient_id, created_at);
create index messages_recipient_idx on public.messages (recipient_id, created_at);

-- ---------------------------------------------------------------------
-- 通報・ブロック
-- ---------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 1000),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ---------------------------------------------------------------------
-- メール送信のモック（実際には送らず、ここに記録する）
-- ---------------------------------------------------------------------
create table public.mock_emails (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 判定用の関数（RLS から呼ぶため security definer。search_path を固定する）
-- =====================================================================

create or replace function public.my_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.role_of(uid uuid)
returns public.user_role
language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = uid
$$;

-- 18歳未満か
create or replace function public.is_minor(pid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((select age(current_date, birth_date) < interval '18 years' from public.players where id = pid), false)
$$;

-- 連絡解禁日：卒業予定年の2年前の6月15日（値は app_settings で変更可能）
create or replace function public.contact_open_date(pid uuid)
returns date
language sql stable security definer set search_path = public
as $$
  select make_date(p.grad_year - s.contact_years_before_grad, s.contact_month, s.contact_day)
  from public.players p cross join public.app_settings s
  where p.id = pid
$$;

create or replace function public.is_verified_recruiter(uid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.recruiters r
    where r.id = uid and r.verification_status = 'approved' and r.university_id is not null
  )
$$;

create or replace function public.is_approved_player(pid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.players where id = pid and verification_status = 'approved')
$$;

-- 承認済みの保護者か
create or replace function public.is_guardian_of(gid uuid, pid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.guardian_links
    where guardian_id = gid and player_id = pid and status = 'approved'
  )
$$;

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  )
$$;

-- メッセージを送れるか（要件「送信ルール」の表をそのまま実装）
--   選手 → リクルーター           : いつでも可
--   認証済みリクルーター → 選手   : 選手が承認済み、かつ解禁日以降
--   未認証リクルーター → 選手     : 不可
--   それ以外の組み合わせ           : 不可
create or replace function public.can_message(sender uuid, recipient uuid)
returns boolean
language plpgsql stable security definer set search_path = public
as $$
declare
  s_role public.user_role := public.role_of(sender);
  r_role public.user_role := public.role_of(recipient);
begin
  if sender is null or recipient is null or sender = recipient then
    return false;
  end if;
  if public.is_blocked_between(sender, recipient) then
    return false;
  end if;

  if s_role = 'player' and r_role = 'recruiter' then
    return public.is_approved_player(sender);
  end if;

  if s_role = 'recruiter' and r_role = 'player' then
    return public.is_verified_recruiter(sender)
      and public.is_approved_player(recipient)
      and current_date >= public.contact_open_date(recipient);
  end if;

  return false;
end;
$$;

-- 送れない理由を返す（画面の表示用。判定そのものは can_message が正本）
create or replace function public.message_block_reason(recipient uuid)
returns text
language plpgsql stable security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  s_role public.user_role := public.role_of(me);
  r_role public.user_role := public.role_of(recipient);
begin
  if public.can_message(me, recipient) then
    return null;
  end if;
  if public.is_blocked_between(me, recipient) then
    return 'blocked';
  end if;
  if s_role = 'player' and r_role = 'recruiter' then
    return 'player_not_approved';
  end if;
  if s_role = 'recruiter' and r_role = 'player' then
    if not public.is_verified_recruiter(me) then
      return 'recruiter_not_verified';
    end if;
    if not public.is_approved_player(recipient) then
      return 'player_not_approved';
    end if;
    return 'before_contact_date';
  end if;
  return 'not_allowed';
end;
$$;

-- =====================================================================
-- 新規ユーザー作成時にプロフィールを作る
-- 役割は player / recruiter / parent のいずれかのみ。admin は自分で選べない。
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  requested text := new.raw_user_meta_data ->> 'role';
  r public.user_role;
begin
  if requested in ('player', 'recruiter', 'parent') then
    r := requested::public.user_role;
  else
    r := 'player';
  end if;

  insert into public.profiles (id, role, display_name, locale)
  values (
    new.id,
    r,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data ->> 'locale' = 'en' then 'en' else 'ja' end
  );
  if r = 'recruiter' then
    insert into public.recruiters (id) values (new.id);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger players_touch before update on public.players
  for each row execute function public.touch_updated_at();

-- =====================================================================
-- 審査・認証フロー用の関数（RPC）
-- =====================================================================

-- 選手が本人確認書類を提出する → 審査中
create or replace function public.submit_player_verification(doc_path text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if public.my_role() <> 'player' then
    raise exception 'only players can submit';
  end if;
  if doc_path is null or split_part(doc_path, '/', 1) <> auth.uid()::text then
    raise exception 'invalid document path';
  end if;
  update public.players
     set id_document_path = doc_path,
         verification_status = 'under_review'
   where id = auth.uid() and verification_status in ('unsubmitted', 'rejected');
end;
$$;

-- 選手が保護者を招待する（招待メールはモック）
create or replace function public.invite_guardian(email text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  link public.guardian_links;
  pname text;
begin
  if public.my_role() <> 'player' then
    raise exception 'only players can invite a guardian';
  end if;
  if email is null or position('@' in email) = 0 then
    raise exception 'invalid email';
  end if;

  insert into public.guardian_links (player_id, guardian_email)
  values (auth.uid(), lower(trim(email)))
  on conflict (player_id) do update
    set guardian_email = excluded.guardian_email,
        invite_token = gen_random_uuid(),
        guardian_id = null,
        status = 'unsubmitted',
        id_document_path = null,
        approved_at = null
  returning * into link;

  select display_name into pname from public.profiles where id = auth.uid();

  insert into public.mock_emails (to_email, subject, body)
  values (
    link.guardian_email,
    '【テニスリクルーティングSNS】保護者登録のお願い / Guardian invitation',
    pname || ' さんが、あなたを保護者として登録しようとしています。' || chr(10) ||
    '次のリンクから保護者アカウントを作成し、身分証を提出してください。' || chr(10) ||
    '/guardian/accept?token=' || link.invite_token
  );
  return link.invite_token;
end;
$$;

-- 招待トークンから招待内容を確認する（ログイン前でも呼べる）
create or replace function public.get_guardian_invite(token uuid)
returns table (player_name text, guardian_email text, status public.verification_status, accepted boolean)
language sql stable security definer set search_path = public
as $$
  select pr.display_name, g.guardian_email, g.status, g.guardian_id is not null
  from public.guardian_links g
  join public.profiles pr on pr.id = g.player_id
  where g.invite_token = token
$$;

-- 保護者が招待を受け、身分証を提出する → 審査中
create or replace function public.accept_guardian_invite(token uuid, doc_path text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if public.my_role() <> 'parent' then
    raise exception 'only guardian accounts can accept';
  end if;
  if doc_path is null or split_part(doc_path, '/', 1) <> auth.uid()::text then
    raise exception 'invalid document path';
  end if;
  update public.guardian_links
     set guardian_id = auth.uid(),
         id_document_path = doc_path,
         status = 'under_review'
   where invite_token = token
     and (guardian_id is null or guardian_id = auth.uid())
     and status in ('unsubmitted', 'rejected', 'under_review');
  if not found then
    raise exception 'invite not found';
  end if;
end;
$$;

-- リクルーターが所属大学の認証を申請する → 審査中
-- 公式メールアドレスのドメインが大学のドメインと一致することを確認する（モック）
create or replace function public.submit_recruiter_verification(univ uuid, email text, job_title text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  domain text;
begin
  if public.my_role() <> 'recruiter' then
    raise exception 'only recruiters can submit';
  end if;
  select email_domain into domain from public.universities where id = univ;
  if domain is null then
    raise exception 'university not found';
  end if;
  if lower(split_part(email, '@', 2)) <> lower(domain) then
    raise exception 'email_domain_mismatch';
  end if;

  update public.recruiters
     set university_id = univ,
         official_email = lower(trim(email)),
         title = job_title,
         verification_status = 'under_review'
   where id = auth.uid() and verification_status <> 'approved';

  insert into public.mock_emails (to_email, subject, body)
  values (
    lower(trim(email)),
    '【Tennis Recruiting SNS】Verify your university email',
    'This is a mock verification email. Your request is now under review by the administrator.'
  );
end;
$$;

-- 管理者による承認・却下
create or replace function public.admin_set_player_status(pid uuid, new_status public.verification_status)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  -- 未成年は保護者の承認が済んでいないと承認できない
  if new_status = 'approved' and public.is_minor(pid) and not exists (
    select 1 from public.guardian_links where player_id = pid and status = 'approved'
  ) then
    raise exception 'guardian_not_approved';
  end if;
  update public.players set verification_status = new_status where id = pid;
end;
$$;

create or replace function public.admin_set_guardian_status(link_id uuid, new_status public.verification_status)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  update public.guardian_links
     set status = new_status,
         approved_at = case when new_status = 'approved' then now() else null end
   where id = link_id;
end;
$$;

create or replace function public.admin_set_recruiter_status(rid uuid, new_status public.verification_status)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  update public.recruiters set verification_status = new_status where id = rid;
end;
$$;

-- =====================================================================
-- 選手の公開ディレクトリ（検索・閲覧用のビュー）
--   * 承認済みの選手だけを出す
--   * 学校名・地域は本人の公開設定に従って隠す
--   * ブロック関係にある相手には出さない
-- ビューの所有者権限で players を読み、列の出し分けをここで行う。
-- =====================================================================
create view public.player_directory
with (security_barrier = true)
as
select
  p.id,
  pr.display_name,
  p.name_ja,
  p.name_en,
  p.gender,
  p.grad_year,
  p.school_level,
  case when p.show_school then p.school_name end as school_name,
  case when p.show_region then p.region end as region,
  p.handedness,
  p.play_style,
  p.utr,
  p.jta_rank,
  p.gpa,
  p.toefl,
  p.eiken,
  p.results,
  p.video_url,
  p.bio,
  public.is_minor(p.id) as is_minor,
  public.contact_open_date(p.id) as contact_open_date
from public.players p
join public.profiles pr on pr.id = p.id
where p.verification_status = 'approved'
  and auth.uid() is not null
  and not public.is_blocked_between(auth.uid(), p.id);

-- =====================================================================
-- 権限（列単位）
-- 審査ステータスなどは本人が直接書き換えられないようにする
-- =====================================================================
revoke all on all tables in schema public from anon;
revoke insert, update on public.profiles, public.players, public.recruiters, public.guardian_links from authenticated;

grant update (display_name, locale) on public.profiles to authenticated;

grant insert (id, name_ja, name_en, gender, birth_date, grad_year, school_level, school_name, region,
              show_school, show_region, handedness, play_style, utr, jta_rank, gpa, toefl, eiken,
              results, video_url, bio)
  on public.players to authenticated;
grant update (name_ja, name_en, gender, birth_date, grad_year, school_level, school_name, region,
              show_school, show_region, handedness, play_style, utr, jta_rank, gpa, toefl, eiken,
              results, video_url, bio)
  on public.players to authenticated;

grant insert (id) on public.recruiters to authenticated;

revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

revoke update on public.app_settings from authenticated;
revoke insert, update, delete on public.mock_emails from authenticated;

grant select on public.player_directory to authenticated;
-- 開発用メールボックス（モック）はログイン前でも見られるようにする
grant select on public.mock_emails to anon;

-- 関数の実行権限
revoke execute on all functions in schema public from anon, public;
grant execute on all functions in schema public to authenticated;
grant execute on function public.get_guardian_invite(uuid) to anon;

-- =====================================================================
-- 行レベルセキュリティ
-- =====================================================================
alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.universities enable row level security;
alter table public.players enable row level security;
alter table public.recruiters enable row level security;
alter table public.guardian_links enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.university_follows enable row level security;
alter table public.watchlist enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.mock_emails enable row level security;

-- 設定値：誰でも読める（更新は権限で禁止）
create policy "settings readable" on public.app_settings
  for select to authenticated using (true);

-- プロフィール：ログインユーザーは読める。自分の分だけ更新できる
create policy "profiles readable" on public.profiles
  for select to authenticated using (true);
create policy "profiles self update" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 大学：誰でも読める。登録・変更は管理者のみ
create policy "universities readable" on public.universities
  for select to authenticated using (true);
create policy "universities admin write" on public.universities
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 選手（元テーブル）：本人・承認済みの保護者・管理者だけ。
-- 他のユーザーは player_directory ビュー経由で、公開設定に沿った列だけを見る。
create policy "players self or guardian read" on public.players
  for select to authenticated
  using (id = auth.uid() or public.is_guardian_of(auth.uid(), id) or public.is_admin());
create policy "players self insert" on public.players
  for insert to authenticated
  with check (id = auth.uid() and public.my_role() = 'player');
create policy "players self update" on public.players
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- リクルーター：ログインユーザーは読める（所属大学と認証状態を表示するため）
create policy "recruiters readable" on public.recruiters
  for select to authenticated using (true);
create policy "recruiters self insert" on public.recruiters
  for insert to authenticated
  with check (id = auth.uid() and public.my_role() = 'recruiter');

-- 保護者の紐づけ：選手本人・保護者本人・管理者
create policy "guardian links read" on public.guardian_links
  for select to authenticated
  using (player_id = auth.uid() or guardian_id = auth.uid() or public.is_admin());

-- 投稿：ブロック関係にない相手の投稿を読める。
-- 選手の投稿は、承認済みの選手のものだけ他人に見せる。
create policy "posts readable" on public.posts
  for select to authenticated
  using (
    author_id = auth.uid()
    or (
      not public.is_blocked_between(auth.uid(), author_id)
      and (public.role_of(author_id) <> 'player' or public.is_approved_player(author_id))
    )
  );
create policy "posts self insert" on public.posts
  for insert to authenticated
  with check (author_id = auth.uid() and public.my_role() in ('player', 'recruiter'));
create policy "posts self delete" on public.posts
  for delete to authenticated using (author_id = auth.uid() or public.is_admin());

-- フォロー
create policy "follows readable" on public.follows
  for select to authenticated using (true);
create policy "follows self insert" on public.follows
  for insert to authenticated
  with check (follower_id = auth.uid() and not public.is_blocked_between(follower_id, followee_id));
create policy "follows self delete" on public.follows
  for delete to authenticated using (follower_id = auth.uid());

-- 大学のフォロー（選手のみ）。リクルーターは自分の大学をフォローしている選手を見られる
create policy "university follows readable" on public.university_follows
  for select to authenticated
  using (
    player_id = auth.uid()
    or public.is_admin()
    or (
      public.is_approved_player(player_id)
      and exists (
        select 1 from public.recruiters r
        where r.id = auth.uid() and r.university_id = university_follows.university_id
          and r.verification_status = 'approved'
      )
    )
  );
create policy "university follows self insert" on public.university_follows
  for insert to authenticated
  with check (player_id = auth.uid() and public.my_role() = 'player');
create policy "university follows self delete" on public.university_follows
  for delete to authenticated using (player_id = auth.uid());

-- ウォッチリスト：リクルーター本人だけ
create policy "watchlist own" on public.watchlist
  for select to authenticated using (recruiter_id = auth.uid());
create policy "watchlist insert" on public.watchlist
  for insert to authenticated
  with check (
    recruiter_id = auth.uid()
    and public.my_role() = 'recruiter'
    and public.is_approved_player(player_id)
    and not public.is_blocked_between(recruiter_id, player_id)
  );
create policy "watchlist update" on public.watchlist
  for update to authenticated using (recruiter_id = auth.uid()) with check (recruiter_id = auth.uid());
create policy "watchlist delete" on public.watchlist
  for delete to authenticated using (recruiter_id = auth.uid());

-- イベント：誰でも読める。どの主催者でも同じ形で登録できる（選手以外）
create policy "events readable" on public.events
  for select to authenticated using (true);
create policy "events insert" on public.events
  for insert to authenticated
  with check (created_by = auth.uid() and public.my_role() in ('recruiter', 'parent', 'admin'));
create policy "events update" on public.events
  for update to authenticated
  using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());
create policy "events delete" on public.events
  for delete to authenticated using (created_by = auth.uid() or public.is_admin());

-- イベントの参加予定：承認済みの選手の分だけ他人に見せる
create policy "participants readable" on public.event_participants
  for select to authenticated
  using (player_id = auth.uid() or public.is_approved_player(player_id));
create policy "participants self insert" on public.event_participants
  for insert to authenticated
  with check (player_id = auth.uid() and public.my_role() = 'player');
create policy "participants self delete" on public.event_participants
  for delete to authenticated using (player_id = auth.uid());

-- メッセージ：送信者・受信者・承認済みの保護者・管理者が読める
create policy "messages read" on public.messages
  for select to authenticated
  using (
    sender_id = auth.uid()
    or recipient_id = auth.uid()
    or public.is_guardian_of(auth.uid(), sender_id)
    or public.is_guardian_of(auth.uid(), recipient_id)
    or public.is_admin()
  );
-- 送信ルールはここで強制する（画面でボタンを隠すだけにしない）
create policy "messages send" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.can_message(sender_id, recipient_id));
create policy "messages mark read" on public.messages
  for update to authenticated
  using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- 通報：本人が作成し、本人と管理者が読める
create policy "reports insert" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports read" on public.reports
  for select to authenticated using (reporter_id = auth.uid() or public.is_admin());
create policy "reports admin update" on public.reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ブロック：本人だけ
create policy "blocks own read" on public.blocks
  for select to authenticated using (blocker_id = auth.uid());
create policy "blocks own insert" on public.blocks
  for insert to authenticated with check (blocker_id = auth.uid());
create policy "blocks own delete" on public.blocks
  for delete to authenticated using (blocker_id = auth.uid());

-- モックのメールボックス：開発用なので誰でも読める
create policy "mock emails readable" on public.mock_emails
  for select to anon, authenticated using (true);

-- ブロックしたら、相互のフォローを外す
create or replace function public.on_block_created()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.follows
   where (follower_id = new.blocker_id and followee_id = new.blocked_id)
      or (follower_id = new.blocked_id and followee_id = new.blocker_id);
  delete from public.watchlist
   where (recruiter_id = new.blocker_id and player_id = new.blocked_id)
      or (recruiter_id = new.blocked_id and player_id = new.blocker_id);
  return new;
end;
$$;
create trigger blocks_cleanup after insert on public.blocks
  for each row execute function public.on_block_created();

-- =====================================================================
-- ストレージ：本人確認書類（非公開）
-- パスは「ユーザーID/ファイル名」。本人と管理者だけが読める。
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('id-documents', 'id-documents', false, 5242880, array['image/png', 'image/jpeg', 'application/pdf'])
on conflict (id) do nothing;

create policy "id docs upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'id-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "id docs read own or admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'id-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
