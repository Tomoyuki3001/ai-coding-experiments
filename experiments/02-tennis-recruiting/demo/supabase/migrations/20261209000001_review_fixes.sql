-- =====================================================================
-- 画面確認で見つかった問題の修正（2026-12-09）
--  1. 保護者招待メールの文面（「登録しました」→「招待しました」）
--  2. 未成年の選手は、保護者が紐づき書類を出していないと承認できないようにする
-- =====================================================================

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
    pname || ' さんから、保護者としての登録を依頼されました。下のリンクから保護者アカウントを作成し、身分証を提出してください。'
      || E'\n\n' || pname || ' has invited you to register as their guardian. Please create a guardian account from the link below and submit your ID.',
    app_url || '/guardian/invite/' || inv.token
  );
  return inv.id;
end;
$$;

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

  -- 未成年は、書類を出した保護者が紐づいていないと承認できない
  if approve and public.is_minor(pid) and not exists (
    select 1 from public.guardian_links gl
    join public.identity_documents d on d.owner_id = gl.guardian_id and d.status in ('under_review', 'approved')
    where gl.player_id = pid and gl.released_at is null
  ) then
    raise exception 'minor player needs a linked guardian with an identity document';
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
