-- =====================================================================
-- 契約済み選手への連絡ブロック
--
-- 選手が大学と正式に契約（奨学金契約への署名など）したら、
--   * 選手のプロフィールに「契約済み（大学名）」と表示する
--   * 契約した大学以外のリクルーターからは、新しいメッセージを送れない
--   * 選手からの送信と、契約した大学のリクルーターとのやり取りはこれまでどおり
-- 参考：奨学金契約に署名した選手には、他のD1校は連絡できない（NCAA Proposal 2024-55）
--
-- 契約の事実は本人の申告だけでは決めず、管理者が確認して登録する（本人確認と同じ考え方）。
-- 送信の可否は can_message（RLS）で判定するので、画面を通さない送信も拒否される。
-- =====================================================================

create table public.player_commitments (
  player_id uuid primary key references public.players (id) on delete cascade,
  university_id uuid not null references public.universities (id),
  -- 契約書に署名した日
  signed_on date not null,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index player_commitments_university_idx on public.player_commitments (university_id);

-- ---------------------------------------------------------------------
-- 判定用の関数
-- ---------------------------------------------------------------------

-- 選手が、リクルーターの所属大学以外と契約済みか
create or replace function public.is_committed_elsewhere(pid uuid, rid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.player_commitments c
    where c.player_id = pid
      and c.university_id is distinct from (select r.university_id from public.recruiters r where r.id = rid)
  )
$$;

-- メッセージを送れるか（送信ルールに「契約済み」を追加）
--   選手 → リクルーター           : いつでも可（契約後も同じ）
--   認証済みリクルーター → 選手   : 選手が承認済み、かつ解禁日以降、
--                                   かつ選手が他大学と契約済みでない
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
      and not public.is_committed_elsewhere(recipient, sender)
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
    if public.is_committed_elsewhere(recipient, me) then
      return 'player_committed';
    end if;
    return 'before_contact_date';
  end if;
  return 'not_allowed';
end;
$$;

-- ---------------------------------------------------------------------
-- 管理者による契約の登録・取り消し
-- ---------------------------------------------------------------------
create or replace function public.admin_set_commitment(pid uuid, univ uuid, signed date)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if not exists (select 1 from public.players where id = pid) then
    raise exception 'player not found';
  end if;
  if not exists (select 1 from public.universities where id = univ) then
    raise exception 'university not found';
  end if;
  if signed is null or signed > current_date then
    raise exception 'invalid signed date';
  end if;

  insert into public.player_commitments (player_id, university_id, signed_on, recorded_by)
  values (pid, univ, signed, auth.uid())
  on conflict (player_id) do update
    set university_id = excluded.university_id,
        signed_on = excluded.signed_on,
        recorded_by = excluded.recorded_by,
        created_at = now();
end;
$$;

create or replace function public.admin_clear_commitment(pid uuid)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  delete from public.player_commitments where player_id = pid;
end;
$$;

-- ---------------------------------------------------------------------
-- 公開ディレクトリに契約先を追加（既存の列はそのまま、末尾に足す）
-- ---------------------------------------------------------------------
create or replace view public.player_directory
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
  public.contact_open_date(p.id) as contact_open_date,
  c.university_id as committed_university_id,
  u.name as committed_university_name,
  u.name_ja as committed_university_name_ja,
  c.signed_on as committed_on
from public.players p
join public.profiles pr on pr.id = p.id
left join public.player_commitments c on c.player_id = p.id
left join public.universities u on u.id = c.university_id
where p.verification_status = 'approved'
  and auth.uid() is not null
  and not public.is_blocked_between(auth.uid(), p.id);

-- ---------------------------------------------------------------------
-- 権限：読むのはログインユーザー、書くのは管理者用の関数だけ
-- ---------------------------------------------------------------------
revoke all on public.player_commitments from anon, authenticated;
grant select on public.player_commitments to authenticated;

revoke execute on function public.is_committed_elsewhere(uuid, uuid) from anon, public;
revoke execute on function public.admin_set_commitment(uuid, uuid, date) from anon, public;
revoke execute on function public.admin_clear_commitment(uuid) from anon, public;
grant execute on function public.is_committed_elsewhere(uuid, uuid) to authenticated;
grant execute on function public.admin_set_commitment(uuid, uuid, date) to authenticated;
grant execute on function public.admin_clear_commitment(uuid) to authenticated;

alter table public.player_commitments enable row level security;

-- 契約は公開情報。承認済みの選手の分は誰でも読める。承認前は本人・保護者・管理者だけ
create policy "commitments readable" on public.player_commitments
  for select to authenticated
  using (
    player_id = auth.uid()
    or public.is_approved_player(player_id)
    or public.is_guardian_of(auth.uid(), player_id)
    or public.is_admin()
  );
