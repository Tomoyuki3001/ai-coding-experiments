-- =====================================================================
-- 開発用のモック受信箱
-- 招待された保護者はまだアカウントを持たないため、受信箱は未ログインでも見られる必要がある。
-- app_settings の dev_mailbox_enabled が true のときだけ中身を返す（本番相当の環境では false にする）。
-- =====================================================================

insert into public.app_settings (key, value) values ('dev_mailbox_enabled', 'false')
on conflict (key) do nothing;

create or replace function public.dev_list_mock_emails()
returns setof public.mock_emails
language sql stable security definer set search_path = ''
as $$
  select m.* from public.mock_emails m
  where coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'dev_mailbox_enabled'), false)
  order by m.created_at desc
  limit 100;
$$;

revoke all on function public.dev_list_mock_emails() from public;
grant execute on function public.dev_list_mock_emails() to anon, authenticated;
