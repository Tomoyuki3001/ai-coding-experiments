-- =====================================================================
-- 判定関数・状態遷移の関数・サインアップトリガー
-- すべての権限判定はここに集約し、RLS ポリシーから呼ぶ
-- =====================================================================

-- ---------- 判定関数 ----------

create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_verified_recruiter(uid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.recruiters r
    where r.profile_id = uid and r.verification_status = 'approved'
  );
$$;

create or replace function public.adult_age()
returns integer
language sql stable security definer set search_path = ''
as $$
  select coalesce((select (value #>> '{}')::int from public.app_settings where key = 'adult_age'), 18);
$$;

create or replace function public.is_minor(pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select p.birth_date + make_interval(years => public.adult_age()) > current_date
    from public.players p where p.profile_id = pid
  ), false);
$$;

-- 解禁日 ＝ make_date(卒業予定年 − years_before_grad, month, day)
create or replace function public.contact_open_date_for(grad_year integer)
returns date
language sql stable security definer set search_path = ''
as $$
  select make_date(
    grad_year - coalesce((r.value ->> 'years_before_grad')::int, 2),
    coalesce((r.value ->> 'month')::int, 6),
    coalesce((r.value ->> 'day')::int, 15)
  )
  from (select (select value from public.app_settings where key = 'contact_open_rule') as value) r;
$$;

create or replace function public.contact_open_date(pid uuid)
returns date
language sql stable security definer set search_path = ''
as $$
  select public.contact_open_date_for(p.grad_year) from public.players p where p.profile_id = pid;
$$;

create or replace function public.is_guardian_of(pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.guardian_links gl
    where gl.player_id = pid and gl.guardian_id = auth.uid() and gl.released_at is null
  );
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

create or replace function public.is_approved_player(pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.players where profile_id = pid and verification_status = 'approved'
  );
$$;

-- リクルーターがその選手に連絡（会話の開始・送信・返信）できるか
create or replace function public.can_recruiter_contact(rid uuid, pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    public.is_verified_recruiter(rid)                              -- ① 認証済みリクルーター
    and exists (
      select 1 from public.players p
      where p.profile_id = pid
        and p.verification_status = 'approved'                     -- ② 承認済みの選手
        and not p.is_committed                                     -- ③（将来）契約済みでない
    )
    and current_date >= public.contact_open_date(pid)              -- ④ 解禁日以降
    and not public.is_blocked_between(rid, pid);                   -- ⑤ ブロック関係なし
$$;

-- 画面表示用：連絡できない理由を返す（null なら連絡可）
create or replace function public.recruiter_contact_block_reason(pid uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when public.current_user_role() is distinct from 'recruiter' then 'not_recruiter'
    when not public.is_verified_recruiter(auth.uid()) then 'recruiter_not_verified'
    when not public.is_approved_player(pid) then 'player_not_approved'
    when public.is_blocked_between(auth.uid(), pid) then 'blocked'
    when exists (select 1 from public.players where profile_id = pid and is_committed) then 'committed'
    when current_date < public.contact_open_date(pid) then 'before_open_date'
    else null
  end;
$$;

-- 投稿を公開できる作者か（承認済み選手、またはリクルーター・管理者）
create or replace function public.is_public_author(uid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles pr
    where pr.id = uid
      and (pr.role in ('recruiter', 'admin') or public.is_approved_player(uid))
  );
$$;

-- ---------- 選手の審査状態を再計算 ----------
-- approved のものは触らない。rejected は再提出（新しい書類）があったときだけ再計算される
create or replace function public.recompute_player_status(pid uuid)
returns public.verification_status
language plpgsql security definer set search_path = ''
as $$
declare
  cur public.verification_status;
  has_doc boolean;
  guardian_ready boolean;
  next_status public.verification_status;
begin
  select verification_status into cur from public.players where profile_id = pid for update;
  if cur is null or cur = 'approved' then
    return cur;
  end if;

  select exists (
    select 1 from public.identity_documents
    where owner_id = pid and status = 'under_review'
  ) into has_doc;

  select exists (
    select 1 from public.guardian_links gl
    join public.identity_documents d on d.owner_id = gl.guardian_id and d.status in ('under_review', 'approved')
    where gl.player_id = pid and gl.released_at is null
  ) into guardian_ready;

  if not has_doc then
    next_status := case when cur = 'rejected' then 'rejected' else 'draft' end;
  elsif public.is_minor(pid) and not guardian_ready then
    next_status := 'pending_guardian';
  else
    next_status := 'under_review';
  end if;

  update public.players set verification_status = next_status, updated_at = now() where profile_id = pid;
  return next_status;
end;
$$;

-- ---------- 身分証の提出（選手・保護者） ----------
create or replace function public.submit_identity_document(path text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  r public.user_role;
  linked record;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if split_part(path, '/', 1) <> uid::text then
    raise exception 'document path must be under your own folder';
  end if;
  select role into r from public.profiles where id = uid;
  if r not in ('player', 'guardian') then
    raise exception 'only players and guardians submit identity documents';
  end if;

  -- 以前の未審査の書類は置き換える
  update public.identity_documents set status = 'rejected', reviewed_at = now()
    where owner_id = uid and status = 'under_review';
  insert into public.identity_documents (owner_id, storage_path) values (uid, path);

  if r = 'player' then
    update public.players set verification_status = 'draft'
      where profile_id = uid and verification_status = 'rejected';
    perform public.recompute_player_status(uid);
  else
    for linked in select player_id from public.guardian_links where guardian_id = uid and released_at is null loop
      perform public.recompute_player_status(linked.player_id);
    end loop;
  end if;
end;
$$;

-- ---------- 保護者の招待（選手が実行） ----------
create or replace function public.invite_guardian(email text, app_url text default 'http://localhost:3000')
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  inv public.guardian_invitations;
  pname text;
begin
  if public.current_user_role() is distinct from 'player' then
    raise exception 'only players can invite a guardian';
  end if;
  if email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid email';
  end if;
  if exists (select 1 from auth.users where lower(auth.users.email) = lower(invite_guardian.email) and id = uid) then
    raise exception 'guardian email must differ from your own';
  end if;

  update public.guardian_invitations set status = 'expired'
    where player_id = uid and status = 'sent';
  insert into public.guardian_invitations (player_id, guardian_email)
    values (uid, lower(email)) returning * into inv;

  select name_ja || ' / ' || name_en into pname from public.players where profile_id = uid;

  insert into public.mock_emails (to_email, subject, body, related_url) values (
    lower(email),
    '【テニスリクルーティングSNS】保護者登録のお願い / Guardian invitation',
    pname || ' さんが、あなたを保護者として登録しました。下のリンクから保護者アカウントを作成し、身分証を提出してください。'
      || E'\n\n' || pname || ' has invited you to register as their guardian.',
    app_url || '/guardian/invite/' || inv.token
  );
  return inv.id;
end;
$$;

-- 招待リンクの画面（未ログイン）で、誰からの招待かを表示する
create or replace function public.get_guardian_invitation(invite_token text)
returns table (player_name_ja text, player_name_en text, guardian_email text, status public.invitation_status)
language sql stable security definer set search_path = ''
as $$
  select p.name_ja, p.name_en, i.guardian_email, i.status
  from public.guardian_invitations i
  join public.players p on p.profile_id = i.player_id
  where i.token = invite_token;
$$;

-- ---------- 管理者：審査（モック） ----------
create or replace function public.admin_review_player(pid uuid, approve boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  st public.verification_status;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  select verification_status into st from public.players where profile_id = pid for update;
  if st is distinct from 'under_review' then
    raise exception 'player is not under review (status: %)', st;
  end if;

  update public.identity_documents
    set status = case when approve then 'approved'::public.verification_status else 'rejected' end,
        reviewed_by = auth.uid(), reviewed_at = now()
    where status = 'under_review'
      and (owner_id = pid or owner_id in (
        select guardian_id from public.guardian_links where player_id = pid and released_at is null));

  update public.players
    set verification_status = case when approve then 'approved'::public.verification_status else 'rejected' end,
        verified_at = case when approve then now() else null end,
        updated_at = now()
    where profile_id = pid;

  insert into public.mock_emails (to_email, subject, body)
  select u.email,
         case when approve then '【テニスリクルーティングSNS】承認されました / Approved'
              else '【テニスリクルーティングSNS】書類の再提出をお願いします / Please resubmit' end,
         case when approve then 'プロフィールがリクルーターの検索に表示されるようになりました。'
              else '提出された書類を確認できませんでした。もう一度提出してください。' end
  from auth.users u
  where u.id = pid
     or u.id in (select guardian_id from public.guardian_links where player_id = pid and released_at is null);
end;
$$;

create or replace function public.admin_review_recruiter(rid uuid, approve boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  update public.recruiters
    set verification_status = case when approve then 'approved'::public.verification_status else 'rejected' end,
        verified_at = case when approve then now() else null end
    where profile_id = rid and verification_status = 'under_review';
  if not found then raise exception 'recruiter is not under review'; end if;

  insert into public.mock_emails (to_email, subject, body)
  select u.email,
         case when approve then '[Tennis Recruiting SNS] Your affiliation is verified'
              else '[Tennis Recruiting SNS] Verification declined' end,
         case when approve then 'You can now message players whose contact date has opened.'
              else 'We could not verify your affiliation. Please contact support.' end
  from auth.users u where u.id = rid;
end;
$$;

-- ---------- サインアップ時のプロフィール作成 ----------
-- raw_user_meta_data の role によって作る行を分ける。admin はここでは作れない
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r text := meta ->> 'role';
  uni public.universities;
  email_domain text := lower(split_part(new.email, '@', 2));
  inv public.guardian_invitations;
  loc public.ui_locale := coalesce(nullif(meta ->> 'locale', ''), 'ja')::public.ui_locale;
begin
  if r = 'player' then
    insert into public.profiles (id, role, display_name, locale)
      values (new.id, 'player', coalesce(meta ->> 'name_ja', meta ->> 'name_en'), loc);
    insert into public.players (profile_id, name_ja, name_en, birth_date, school_level, grade, grad_year)
      values (
        new.id,
        meta ->> 'name_ja',
        meta ->> 'name_en',
        (meta ->> 'birth_date')::date,
        (meta ->> 'school_level')::public.school_level,
        (meta ->> 'grade')::smallint,
        (meta ->> 'grad_year')::smallint
      );

  elsif r = 'recruiter' then
    select * into uni from public.universities where id = (meta ->> 'university_id')::uuid;
    if uni.id is null then
      raise exception 'unknown university';
    end if;
    if not (email_domain = any (uni.email_domains)) then
      raise exception 'email domain % is not an official domain of %', email_domain, uni.name;
    end if;
    insert into public.profiles (id, role, display_name, locale)
      values (new.id, 'recruiter', meta ->> 'display_name', loc);
    insert into public.recruiters (profile_id, university_id, title, official_email)
      values (new.id, uni.id, coalesce(nullif(meta ->> 'title', ''), 'Coach'), lower(new.email));

  elsif r = 'guardian' then
    select * into inv from public.guardian_invitations
      where token = meta ->> 'invite_token' and status = 'sent' for update;
    if inv.id is null then
      raise exception 'invalid or used invitation';
    end if;
    if lower(inv.guardian_email) <> lower(new.email) then
      raise exception 'email does not match the invitation';
    end if;
    insert into public.profiles (id, role, display_name, locale)
      values (new.id, 'guardian', meta ->> 'display_name', loc);
    insert into public.guardian_links (player_id, guardian_id) values (inv.player_id, new.id);
    update public.guardian_invitations
      set status = 'accepted', accepted_at = now(), accepted_by = new.id
      where id = inv.id;

  else
    -- admin などはサインアップでは作れない（seed かダッシュボードで作る）
    if coalesce((new.raw_app_meta_data ->> 'seed_admin')::boolean, false) then
      insert into public.profiles (id, role, display_name, locale)
        values (new.id, 'admin', coalesce(meta ->> 'display_name', 'Admin'), loc);
    else
      raise exception 'invalid role';
    end if;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 会話にメッセージが入ったら last_message_at を更新
create or replace function public.touch_conversation()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.touch_conversation();
