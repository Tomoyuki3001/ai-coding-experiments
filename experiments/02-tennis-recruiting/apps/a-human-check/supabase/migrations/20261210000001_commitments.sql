-- =====================================================================
-- 契約済み選手への連絡制限（2026-12-10）
--  選手が大学と正式に契約（奨学金契約への署名など）したら、
--  ・プロフィールに「契約済み（大学名）」を表示する
--  ・契約した大学以外のリクルーターは、会話の開始・送信・返信ができない
--  ・選手からの送信と、契約した大学のリクルーターとのやり取りは従来どおり
--  契約の登録・取り消しは管理者だけが行う（書類を確認したつもりのモック）
-- =====================================================================

-- ---------- 列：どの大学と契約したかを持つ ----------
-- 公開ビューが is_committed を参照していないので、ビューを作り直す前に列を入れ替えられる
alter table public.players
  add column committed_university_id uuid references public.universities (id),
  add column committed_on date,
  add column committed_recorded_by uuid references public.profiles (id),
  add constraint players_commitment_consistent check (
    (committed_university_id is null and committed_on is null)
    or (committed_university_id is not null and committed_on is not null)
  );

alter table public.players drop column is_committed;

-- 選手本人は契約の列を変更できない（GRANT UPDATE (列) に含めない。既存の GRANT は列指定なので追加不要）

-- ---------- 判定関数 ----------
-- リクルーターの所属大学
create or replace function public.recruiter_university_of(rid uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select university_id from public.recruiters where profile_id = rid;
$$;

-- そのリクルーターから見て、選手が「他校と契約済み」か
create or replace function public.is_committed_elsewhere(rid uuid, pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.players p
    where p.profile_id = pid
      and p.committed_university_id is not null
      and p.committed_university_id is distinct from public.recruiter_university_of(rid)
  );
$$;

-- リクルーターがその選手に連絡（会話の開始・送信・返信）できるか
-- 会話の開始・メッセージ送信の RLS ポリシーがこの関数を呼ぶので、ここを変えれば両方に効く
create or replace function public.can_recruiter_contact(rid uuid, pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    public.is_verified_recruiter(rid)                              -- ① 認証済みリクルーター
    and public.is_approved_player(pid)                             -- ② 承認済みの選手
    and not public.is_committed_elsewhere(rid, pid)                -- ③ 他校と契約済みでない（契約先の大学は可）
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
    when public.is_committed_elsewhere(auth.uid(), pid) then 'committed'
    when current_date < public.contact_open_date(pid) then 'before_open_date'
    else null
  end;
$$;

-- ---------- 管理者：契約の登録・取り消し ----------
create or replace function public.admin_set_commitment(pid uuid, university uuid, signed_on date)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  uni_name text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if not public.is_approved_player(pid) then raise exception 'player is not approved'; end if;
  select name into uni_name from public.universities where id = university;
  if uni_name is null then raise exception 'unknown university'; end if;
  if signed_on is null or signed_on > current_date then raise exception 'invalid signing date'; end if;

  update public.players
    set committed_university_id = university,
        committed_on = signed_on,
        committed_recorded_by = auth.uid(),
        updated_at = now()
    where profile_id = pid;

  insert into public.mock_emails (to_email, subject, body)
  select u.email,
         '【テニスリクルーティングSNS】契約を登録しました / Commitment recorded',
         uni_name || ' との契約を登録しました。プロフィールに「契約済み」と表示され、他の大学のリクルーターからは新しいメッセージが届かなくなります。'
           || E'\n\n' || 'Your commitment to ' || uni_name || ' has been recorded. Recruiters from other universities can no longer send you new messages.'
  from auth.users u
  where u.id = pid
     or u.id in (select guardian_id from public.guardian_links where player_id = pid and released_at is null);
end;
$$;

create or replace function public.admin_clear_commitment(pid uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  update public.players
    set committed_university_id = null, committed_on = null, committed_recorded_by = null, updated_at = now()
    where profile_id = pid and committed_university_id is not null;
  if not found then raise exception 'player has no commitment'; end if;
end;
$$;

revoke all on function
  public.recruiter_university_of(uuid),
  public.is_committed_elsewhere(uuid, uuid),
  public.admin_set_commitment(uuid, uuid, date),
  public.admin_clear_commitment(uuid)
from anon, authenticated, public;

grant execute on function
  public.recruiter_university_of(uuid),
  public.is_committed_elsewhere(uuid, uuid),
  public.admin_set_commitment(uuid, uuid, date),
  public.admin_clear_commitment(uuid)
to authenticated;

-- ---------- 公開ビュー：契約先を末尾の列に追加 ----------
create or replace view public.player_directory
with (security_barrier = true)
as
select
  p.profile_id as id,
  p.name_ja,
  p.name_en,
  pr.avatar_url,
  p.school_level,
  p.grade,
  p.grad_year,
  case when p.show_school then p.school_name end as school_name,
  case when p.show_region then p.region end as region,
  case when p.show_birth_year then extract(year from p.birth_date)::int end as birth_year,
  p.handedness,
  p.play_style,
  p.utr,
  p.jta_rank,
  case when p.show_academics then p.gpa end as gpa,
  p.toefl_ibt,
  p.ielts,
  p.eiken,
  p.bio_ja,
  p.bio_en,
  p.video_urls,
  public.is_minor(p.profile_id) as is_minor,
  public.contact_open_date_for(p.grad_year) as contact_open_date,
  p.verified_at,
  p.committed_university_id,
  u.name as committed_university_name,
  u.name_ja as committed_university_name_ja,
  p.committed_on
from public.players p
join public.profiles pr on pr.id = p.profile_id
left join public.universities u on u.id = p.committed_university_id
where p.verification_status = 'approved'
  and auth.uid() is not null
  and not public.is_blocked_between(auth.uid(), p.profile_id);

revoke all on public.player_directory from anon, authenticated;
grant select on public.player_directory to authenticated;
