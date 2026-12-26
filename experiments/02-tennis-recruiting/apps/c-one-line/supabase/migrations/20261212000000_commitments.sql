-- =============================================================
-- 大学との正式契約（奨学金契約への署名など）
-- ・契約した選手のプロフィールに「契約済み（大学名）」と表示する
-- ・契約後は、契約した大学の「確認済み」リクルーター以外は、その選手に新しいメッセージを送れない
--   （選手からの送信は、これまでどおり誰にでもできる）
-- ・契約の登録・変更・削除は運営が Supabase Studio で行う（本人やリクルーターは書き換えられない）
-- =============================================================

create table public.player_commitments (
  player_id uuid primary key references public.player_profiles (id) on delete cascade,
  -- 契約した大学名。リクルーターの recruiter_profiles.university と同じ表記で登録する
  -- （前後の空白と大文字・小文字の違いは無視して照合する）
  university text not null check (char_length(btrim(university)) between 1 and 160),
  signed_on date,
  created_at timestamptz not null default now()
);

alter table public.player_commitments enable row level security;
revoke all on public.player_commitments from anon;
revoke insert, update, delete on public.player_commitments from authenticated;

-- 選手プロフィールが見える人だけが契約情報も見られる（player_profiles の RLS がそのまま効く）
create policy "選手プロフィールが見える人は閲覧可" on public.player_commitments
  for select to authenticated using (
    exists (select 1 from public.player_profiles p where p.id = player_commitments.player_id)
  );

-- リクルーターがこの選手にメッセージを送ってよいか（契約による制限のみを判定する）
-- ・選手が契約していなければ可
-- ・契約していれば、契約した大学の「確認済み」リクルーターのみ可
-- 呼び出した本人に関係する組み合わせ以外は常に false（他人の関係を探れないようにする）
create or replace function public.recruiter_may_message(p_player uuid, p_recruiter uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() in (p_player, p_recruiter) and (
    not exists (select 1 from public.player_commitments where player_id = p_player)
    or exists (
      select 1
      from public.player_commitments pc
      join public.recruiter_profiles r on r.id = p_recruiter
      where pc.player_id = p_player
        and r.verified
        and r.university is not null
        and lower(btrim(r.university)) = lower(btrim(pc.university))
    )
  );
$$;
revoke execute on function public.recruiter_may_message(uuid, uuid) from anon;

-- 会話の開始：リクルーターから始める場合は契約による制限も満たす必要がある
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
      or (
        public.recruiter_may_message(p_player, p_recruiter)
        and (
          exists (select 1 from public.recruiter_profiles where id = p_recruiter and verified)
          or exists (select 1 from public.player_profiles where id = p_player and allow_unverified_contact)
        )
      )
    );
$$;

-- メッセージ送信：既存の会話でも、契約した大学以外のリクルーターからは送れない
drop policy "参加者のみ送信可（ブロック時は不可）" on public.messages;
create policy "参加者のみ送信可（ブロック時・契約後の他大学は不可）" on public.messages
  for insert to authenticated with check (
    sender_id = auth.uid()
    and read_at is null
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and auth.uid() in (c.player_id, c.recruiter_id)
        and not public.is_blocked_between(c.player_id, c.recruiter_id)
        and (auth.uid() = c.player_id or public.recruiter_may_message(c.player_id, c.recruiter_id))
    )
  );

-- 確認済みリクルーターが大学名を自分で書き換えたら「未確認」に戻す
-- （大学名を契約先に書き換えて制限をすり抜けることを防ぐ。運営が Studio で変更した場合はそのまま）
create or replace function public.reset_verified_on_university_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.university is distinct from old.university and auth.uid() = new.id then
    new.verified := false;
  end if;
  return new;
end;
$$;

create trigger on_recruiter_university_change
  before update of university on public.recruiter_profiles
  for each row execute function public.reset_verified_on_university_change();
