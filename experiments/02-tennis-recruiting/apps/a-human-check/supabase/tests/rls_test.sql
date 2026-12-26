-- =====================================================================
-- RLS のテスト（ローカル専用）
-- 実行：npm run test:rls
-- すべてトランザクション内で行い、最後に ROLLBACK するのでデータは変わらない。
-- 各ケースは「そのユーザーとして SQL を実行し、成功（true）／拒否（false）が期待どおりか」を確認する。
-- =====================================================================
\set ON_ERROR_STOP on
\pset footer off
begin;

create temp table rls_results (no serial, name text, expected boolean, actual boolean, detail text);
grant all on rls_results to authenticated;
grant usage on sequence rls_results_no_seq to authenticated;

-- そのユーザーとして sql を実行し、成功したかを記録する
create function pg_temp.expect(uid uuid, name text, expected boolean, sql text)
returns void language plpgsql as $$
declare
  ok boolean := true;
  msg text;
  n bigint;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    execute sql;
    get diagnostics n = row_count;
    -- 期待が「拒否」で、0 行しか影響しなかった（RLS で見えない）場合も拒否として扱う
    if n = 0 and upper(left(ltrim(sql), 6)) in ('UPDATE', 'DELETE') then
      ok := false; msg := '0 rows affected';
    end if;
  exception when others then
    ok := false; msg := sqlerrm;
  end;
  execute 'reset role';
  insert into rls_results (name, expected, actual, detail) values (name, expected, ok, msg);
end $$;

-- そのユーザーとして select count(*) を実行し、件数を記録する
create function pg_temp.expect_count(uid uuid, name text, expected bigint, sql text)
returns void language plpgsql as $$
declare
  c bigint;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  execute 'select count(*) from (' || sql || ') q' into c;
  execute 'reset role';
  insert into rls_results (name, expected, actual, detail)
    values (name, true, c = expected, format('expected %s, got %s', expected, c));
end $$;

\o /dev/null
-- 登場人物
--   miller  : 認証済みリクルーター（PCU）
--   kim     : 未認証リクルーター
--   p04     : 2027卒・成人・解禁済み     （会話 c1 = p04 ⇔ miller）
--   p10     : 2028卒・未成年・解禁済み
--   p16     : 2029卒・未成年・解禁前      （会話 c2 = p16 → miller）
--   p25     : 審査中の選手
--   g16     : p16 の保護者
--   admin   : 管理者
--   （契約済みの選手のテストで使う人物は、そのセクションの冒頭で定義）
\set miller '''20000000-0000-0000-0000-000000000001'''
\set kim    '''20000000-0000-0000-0000-000000000004'''
\set p04    '''30000000-0000-0000-0000-000000000004'''
\set p10    '''30000000-0000-0000-0000-000000000010'''
\set p16    '''30000000-0000-0000-0000-000000000016'''
\set p25    '''30000000-0000-0000-0000-000000000025'''
\set g16    '''50000000-0000-0000-0000-000000000016'''
\set admin  '''00000000-0000-0000-0000-00000000a001'''
\set c1     '''70000000-0000-0000-0000-000000000001'''
\set c2     '''70000000-0000-0000-0000-000000000002'''

-- ---------- 連絡解禁日と認証 ----------
select pg_temp.expect(:miller, '認証済みリクルーター → 解禁済みの選手(p04) に送信できる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'Hello', 'en')$q$, :c1));
select pg_temp.expect(:miller, '認証済みリクルーター → 解禁前の選手(p16) に返信できない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'Hello', 'en')$q$, :c2));
select pg_temp.expect(:miller, '認証済みリクルーター → 解禁前の選手(p16) と会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p16, :miller));
select pg_temp.expect(:miller, '認証済みリクルーター → 解禁済みの未成年(p10) と会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p10, :miller));
select pg_temp.expect(:kim, '未認証リクルーター → 解禁済みの成人(p04) と会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p04, :kim));
select pg_temp.expect(:kim, '未認証リクルーター → 解禁済みの未成年(p10) と会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p10, :kim));
select pg_temp.expect(:miller, 'リクルーターは他人になりすまして送信できない', false,
  format($q$insert into public.messages (conversation_id, sender_id, body, body_lang) values (%L, %L, 'x', 'ja')$q$, :c1, :p04));
select pg_temp.expect(:miller, '審査中の選手(p25) と会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p25, :miller));

-- ---------- 選手からの送信 ----------
select pg_temp.expect(:p16, '解禁前の選手(p16) → リクルーターにはいつでも送れる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'よろしくお願いします', 'ja')$q$, :c2));
select pg_temp.expect(:p16, '解禁前の選手(p16) → 未認証リクルーターと会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p16, :kim));
select pg_temp.expect(:p25, '審査中の選手(p25) は会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p25, :miller));
select pg_temp.expect(:p04, '他人の会話(c2) には送れない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'x', 'ja')$q$, :c2));

-- ---------- 保護者 ----------
select pg_temp.expect_count(:g16, '保護者(g16) は子どもの会話(c2) のメッセージを読める', 2,
  format($q$select 1 from public.messages where conversation_id = %L$q$, :c2));
select pg_temp.expect_count(:g16, '保護者(g16) は他の選手の会話(c1) を読めない', 0,
  format($q$select 1 from public.messages where conversation_id = %L$q$, :c1));
select pg_temp.expect(:g16, '保護者はメッセージを送れない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'x', 'ja')$q$, :c2));
select pg_temp.expect_count(:p04, '選手(p04) は他人の会話(c2) を読めない', 0,
  format($q$select 1 from public.messages where conversation_id = %L$q$, :c2));

-- ---------- メッセージは編集・削除できない ----------
select pg_temp.expect(:p04, '送信済みメッセージは編集できない', false,
  format($q$update public.messages set body = 'edited' where conversation_id = %L$q$, :c1));
select pg_temp.expect(:p04, '送信済みメッセージは削除できない', false,
  format($q$delete from public.messages where conversation_id = %L$q$, :c1));

-- ---------- 選手情報の公開範囲 ----------
select pg_temp.expect_count(:miller, 'リクルーターは選手の元テーブルを読めない（0件）', 0,
  $q$select 1 from public.players$q$);
select pg_temp.expect_count(:miller, '公開ビューには承認済みの選手だけが出る',
  (select count(*) from public.players where verification_status = 'approved'),
  $q$select 1 from public.player_directory$q$);
select pg_temp.expect_count(:miller, '学校名を非公開にした選手は公開ビューで学校名が NULL',
  (select count(*) from public.players where verification_status = 'approved' and (not show_school or school_name is null)),
  $q$select 1 from public.player_directory where school_name is null$q$);
select pg_temp.expect_count(:miller, '公開ビューに生年月日の列はない', 0,
  $q$select 1 from information_schema.columns where table_name = 'player_directory' and column_name = 'birth_date'$q$);
select pg_temp.expect_count(:miller, '公開ビューに審査中の選手(p25) は出ない', 0,
  format($q$select 1 from public.player_directory where id = %L$q$, :p25));
select pg_temp.expect_count(:g16, '保護者は子ども(p16) の元データを読める', 1,
  format($q$select 1 from public.players where profile_id = %L$q$, :p16));

-- ---------- 本人でも変えられない列 ----------
select pg_temp.expect(:p25, '選手は自分の審査状態を approved にできない', false,
  format($q$update public.players set verification_status = 'approved' where profile_id = %L$q$, :p25));
select pg_temp.expect(:p16, '選手は卒業予定年を変えて解禁日を早められない', false,
  format($q$update public.players set grad_year = 2026 where profile_id = %L$q$, :p16));
select pg_temp.expect(:p16, '選手は公開範囲を変えられる', true,
  format($q$update public.players set show_school = true where profile_id = %L$q$, :p16));
select pg_temp.expect(:kim, 'リクルーターは自分の認証状態を変えられない', false,
  format($q$update public.recruiters set verification_status = 'approved' where profile_id = %L$q$, :kim));
select pg_temp.expect(:p04, 'ロールは変更できない', false,
  format($q$update public.profiles set role = 'admin' where id = %L$q$, :p04));

-- ---------- 審査（管理者のみ） ----------
select pg_temp.expect(:p25, '管理者以外は選手を承認できない', false,
  format($q$select public.admin_review_player(%L, true)$q$, :p25));
select pg_temp.expect(:kim, '管理者以外はリクルーターを承認できない', false,
  format($q$select public.admin_review_recruiter(%L, true)$q$, :kim));
-- 保護者のいない未成年を審査中にしておき、承認できないことを確認する
reset role;
update public.players set verification_status = 'under_review' where profile_id = '30000000-0000-0000-0000-000000000026';
select pg_temp.expect(:admin, '保護者が紐づいていない未成年(p26) は管理者でも承認できない', false,
  $q$select public.admin_review_player('30000000-0000-0000-0000-000000000026', true)$q$);
select pg_temp.expect(:admin, '管理者は審査中の選手(p25) を承認できる', true,
  format($q$select public.admin_review_player(%L, true)$q$, :p25));
select pg_temp.expect(:admin, '管理者は未認証リクルーター(kim) を承認できる', true,
  format($q$select public.admin_review_recruiter(%L, true)$q$, :kim));
select pg_temp.expect(:kim, '承認後のリクルーター(kim) は解禁済みの選手(p04) と会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p04, :kim));

-- ---------- ウォッチリスト ----------
select pg_temp.expect_count(:p04, '選手は他人のウォッチリストを見られない', 0,
  $q$select 1 from public.watchlist_items$q$);
select pg_temp.expect(:miller, '解禁前の選手(p16) もウォッチリストには保存できる', true,
  format($q$insert into public.watchlist_items (recruiter_id, player_id) values (%L, %L) on conflict do nothing$q$, :miller, :p16));

-- ---------- ブロック ----------
select pg_temp.expect(:p04, '選手(p04) はリクルーターをブロックできる', true,
  format($q$insert into public.blocks (blocker_id, blocked_id) values (%L, %L)$q$, :p04, :miller));
select pg_temp.expect(:miller, 'ブロックされたリクルーターは送信できない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'Hello', 'en')$q$, :c1));
select pg_temp.expect_count(:miller, 'ブロックされたリクルーターの検索に、その選手は出ない', 0,
  format($q$select 1 from public.player_directory where id = %L$q$, :p04));

-- ---------- 投稿・大学ページ・イベント・通報（確認ポイント(2) 以降の機能） ----------
\set p30 '''30000000-0000-0000-0000-000000000030'''
\set uni1 '''10000000-0000-0000-0000-000000000001'''
\set uni2 '''10000000-0000-0000-0000-000000000002'''
\set ev1 '''60000000-0000-0000-0000-000000000001'''
select pg_temp.expect(:p10, '承認済みの選手は投稿できる', true,
  format($q$insert into public.posts (author_id, body) values (%L, '練習しました')$q$, :p10));
select pg_temp.expect(:p30, '書類未提出の選手は投稿できない', false,
  format($q$insert into public.posts (author_id, body) values (%L, 'test')$q$, :p30));
select pg_temp.expect(:p10, '他人になりすまして投稿できない', false,
  format($q$insert into public.posts (author_id, body) values (%L, 'fake')$q$, :p04));
select pg_temp.expect_count(:p10, '書類未提出の選手の投稿は他人に見えない', 0,
  format($q$select 1 from public.posts where author_id = %L$q$, :p30));
select pg_temp.expect(:miller, '所属大学の認証済みリクルーターは大学ページを編集できる', true,
  format($q$update public.universities set roster_needs = 'test' where id = %L$q$, :uni1));
select pg_temp.expect(:miller, '他大学のページは編集できない', false,
  format($q$update public.universities set roster_needs = 'test' where id = %L$q$, :uni2));
select pg_temp.expect(:p10, '選手は大学ページを編集できない', false,
  format($q$update public.universities set roster_needs = 'test' where id = %L$q$, :uni1));
select pg_temp.expect(:miller, '大学のメールドメインは変更できない', false,
  format($q$update public.universities set email_domains = '{gmail.com}' where id = %L$q$, :uni1));
select pg_temp.expect(:p30, '選手はイベントへの参加予定を自分の分だけ登録できる', true,
  format($q$insert into public.event_participants (event_id, player_id) values (%L, %L)$q$, :ev1, :p30));
select pg_temp.expect(:p30, '他人の参加予定は登録できない', false,
  format($q$insert into public.event_participants (event_id, player_id) values (%L, %L)$q$, :ev1, :p25));
select pg_temp.expect_count(:miller, '承認されていない選手の参加予定は他人に見えない', 0,
  format($q$select 1 from public.event_participants where player_id = %L$q$, :p30));
select pg_temp.expect(:p10, '選手はイベントを登録できない', false,
  format($q$insert into public.events (title, organizer_name, starts_at, ends_at, venue, city, created_by) values ('x','x',now(),now(),'x','x',%L)$q$, :p10));
select pg_temp.expect(:p10, '通報できる', true,
  format($q$insert into public.reports (reporter_id, target_type, target_id, reason) values (%L, 'profile', %L, 'test')$q$, :p10, :miller));
select pg_temp.expect_count(:p04, '他人の通報は見えない', 0,
  format($q$select 1 from public.reports where reporter_id = %L$q$, :p10));
select pg_temp.expect(:p10, '通報の対応状態は管理者以外変えられない', false,
  $q$update public.reports set status = 'resolved'$q$);

-- ---------- 契約済みの選手（p05 は PCU と契約済み） ----------
--   c3 = p05 ⇔ miller（PCU：契約先）、c4 = p05 ⇔ carter（GLSU：他校、契約前からの会話）
\set carter '''20000000-0000-0000-0000-000000000002'''
\set lopez  '''20000000-0000-0000-0000-000000000003'''
\set p05    '''30000000-0000-0000-0000-000000000005'''
\set p07    '''30000000-0000-0000-0000-000000000007'''
\set c3     '''70000000-0000-0000-0000-000000000003'''
\set c4     '''70000000-0000-0000-0000-000000000004'''
select pg_temp.expect(:miller, '契約先(PCU)のリクルーターは契約済みの選手(p05) に送信できる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'See you in August', 'en')$q$, :c3));
select pg_temp.expect(:carter, '他校(GLSU)のリクルーターは契約済みの選手(p05) に既存の会話でも送信できない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'Hello', 'en')$q$, :c4));
select pg_temp.expect(:lopez, '他校(DSU)のリクルーターは契約済みの選手(p05) と会話を始められない', false,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p05, :lopez));
select pg_temp.expect(:p05, '契約済みの選手(p05) → 他校(GLSU)のリクルーターには送れる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'ご連絡ありがとうございました', 'ja')$q$, :c4));
select pg_temp.expect(:p05, '契約済みの選手(p05) → 他校(DSU)のリクルーターと会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p05, :lopez));
select pg_temp.expect_count(:carter, '他校のリクルーターも過去のやり取り(c4) は読める', 1,
  format($q$select 1 from public.messages where conversation_id = %L and sender_id = %L$q$, :c4, :carter));
select pg_temp.expect_count(:carter, '他校のリクルーターには「契約済み」が理由として返る', 1,
  format($q$select 1 where public.recruiter_contact_block_reason(%L) = 'committed'$q$, :p05));
select pg_temp.expect_count(:miller, '契約先のリクルーターには理由が返らない（連絡可）', 1,
  format($q$select 1 where public.recruiter_contact_block_reason(%L) is null$q$, :p05));
select pg_temp.expect_count(:p10, '契約先の大学名は公開ビューで誰でも見られる', 1,
  format($q$select 1 from public.player_directory where id = %L and committed_university_name = 'Pacific Coast University'$q$, :p05));
select pg_temp.expect(:p07, '選手は自分を契約済みにできない', false,
  format($q$update public.players set committed_university_id = %L, committed_on = current_date where profile_id = %L$q$, :uni2, :p07));
select pg_temp.expect(:p05, '選手は自分の契約を消せない', false,
  format($q$update public.players set committed_university_id = null, committed_on = null where profile_id = %L$q$, :p05));
select pg_temp.expect(:miller, 'リクルーターは契約を登録できない', false,
  format($q$select public.admin_set_commitment(%L, %L, current_date)$q$, :p07, :uni1));
select pg_temp.expect(:admin, '管理者でも未承認の選手(p30) の契約は登録できない', false,
  format($q$select public.admin_set_commitment(%L, %L, current_date)$q$, :p30, :uni1));
select pg_temp.expect(:admin, '管理者は未来の署名日では登録できない', false,
  format($q$select public.admin_set_commitment(%L, %L, current_date + 1)$q$, :p07, :uni1));
select pg_temp.expect(:carter, '登録前は GLSU のリクルーターが p07 と会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p07, :carter));
select pg_temp.expect(:admin, '管理者は選手(p07) を PCU と契約済みとして登録できる', true,
  format($q$select public.admin_set_commitment(%L, %L, current_date)$q$, :p07, :uni1));
select pg_temp.expect(:carter, '登録後は GLSU のリクルーターが p07 に送信できない', false,
  format($q$insert into public.messages (conversation_id, body, body_lang)
            select id, 'Hello', 'en' from public.conversations where player_id = %L and recruiter_id = %L$q$, :p07, :carter));
select pg_temp.expect(:miller, '登録後も PCU のリクルーターは p07 と会話を始められる', true,
  format($q$insert into public.conversations (player_id, recruiter_id) values (%L, %L)$q$, :p07, :miller));
select pg_temp.expect(:carter, 'リクルーターは契約を取り消せない', false,
  format($q$select public.admin_clear_commitment(%L)$q$, :p07));
select pg_temp.expect(:admin, '管理者は契約を取り消せる', true,
  format($q$select public.admin_clear_commitment(%L)$q$, :p07));
select pg_temp.expect(:carter, '取り消し後は GLSU のリクルーターが p07 に再び送信できる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang)
            select id, 'Hello again', 'en' from public.conversations where player_id = %L and recruiter_id = %L$q$, :p07, :carter));

-- ---------- 解禁日のルール変更（設定値） ----------
select pg_temp.expect(:miller, 'リクルーターはルールを変更できない', false,
  $q$update public.app_settings set value = '{"years_before_grad": 3, "month": 6, "day": 15}' where key = 'contact_open_rule'$q$);
select pg_temp.expect(:admin, '管理者は解禁日ルールを「卒業の3年前」に変更できる', true,
  $q$update public.app_settings set value = '{"years_before_grad": 3, "month": 6, "day": 15}' where key = 'contact_open_rule'$q$);
select pg_temp.expect(:miller, 'ルール変更後は p16（2029卒 → 2026-06-15 解禁）に返信できる', true,
  format($q$insert into public.messages (conversation_id, body, body_lang) values (%L, 'Hello', 'en')$q$, :c2));

-- ---------- サインアップ時の検査（トリガー） ----------
reset role;
do $$
declare ok boolean;
begin
  -- 大学の公式ドメインでないメールではリクルーター登録できない
  begin
    insert into auth.users (instance_id, id, aud, role, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'fake@gmail.com',
            '{"role":"recruiter","display_name":"Fake","university_id":"10000000-0000-0000-0000-000000000001"}');
    ok := true;
  exception when others then ok := false;
  end;
  insert into rls_results (name, expected, actual) values ('公式ドメイン以外のメールではリクルーター登録できない', false, ok);

  -- サインアップで admin は作れない
  begin
    insert into auth.users (instance_id, id, aud, role, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'evil@demo.local',
            '{"role":"admin","display_name":"Evil"}');
    ok := true;
  exception when others then ok := false;
  end;
  insert into rls_results (name, expected, actual) values ('サインアップで admin ロールは作れない', false, ok);

  -- 招待のメールアドレスと違うアドレスでは保護者登録できない
  begin
    insert into public.guardian_invitations (player_id, guardian_email, token)
      values ('30000000-0000-0000-0000-000000000020', 'parent20@demo.local', 'test-token-20');
    insert into auth.users (instance_id, id, aud, role, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'someone@demo.local',
            '{"role":"guardian","display_name":"X","invite_token":"test-token-20"}');
    ok := true;
  exception when others then ok := false;
  end;
  insert into rls_results (name, expected, actual) values ('招待と違うメールでは保護者登録できない', false, ok);
end $$;

\o
-- ---------- 結果 ----------
select no, case when expected = actual then 'PASS' else 'FAIL' end as result, name,
       left(coalesce(detail, ''), 70) as detail
from rls_results order by no;

select count(*) filter (where expected = actual) as passed,
       count(*) filter (where expected <> actual) as failed
from rls_results;

rollback;
