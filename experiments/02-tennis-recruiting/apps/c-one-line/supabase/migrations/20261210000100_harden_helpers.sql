-- ヘルパー関数は RPC からも呼べてしまうため、呼び出した本人に関係する組み合わせ以外は
-- 何も分からないようにする（他人同士のブロック関係を探れないようにする）

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() in (a, b) and exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

create or replace function public.can_contact(p_player uuid, p_recruiter uuid, p_initiator uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    p_initiator = auth.uid()
    and auth.uid() in (p_player, p_recruiter)
    and exists (select 1 from public.player_profiles where id = p_player)
    and exists (select 1 from public.recruiter_profiles where id = p_recruiter)
    and not public.is_blocked_between(p_player, p_recruiter)
    and (
      p_initiator = p_player
      or exists (select 1 from public.recruiter_profiles where id = p_recruiter and verified)
      or exists (select 1 from public.player_profiles where id = p_player and allow_unverified_contact)
    );
$$;

revoke execute on function public.is_blocked_between(uuid, uuid) from anon;
revoke execute on function public.can_contact(uuid, uuid, uuid) from anon;
revoke execute on function public.current_role_is(public.user_role) from anon;
revoke execute on function public.is_participant(uuid) from anon;
