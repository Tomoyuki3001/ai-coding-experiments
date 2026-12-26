-- =============================================================
-- ローカル開発用のサンプルデータ（`npx supabase db reset` で投入）
-- すべてのテストユーザーのパスワード: password123
-- ※ 実在の人物・大学とは関係のない架空のデータです
-- =============================================================

create or replace function pg_temp.seed_user(p_id uuid, p_email text, p_role text, p_name text)
returns void language plpgsql as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('password123', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('role', p_role, 'display_name', p_name),
    now(), now(), '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id, p_id::text,
          jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
          'email', now(), now(), now());
end;
$$;

-- 選手
select pg_temp.seed_user('11111111-1111-1111-1111-111111111111', 'player1@example.com', 'player', '山田 太郎');
select pg_temp.seed_user('11111111-1111-1111-1111-111111111112', 'player2@example.com', 'player', '佐藤 花子');
select pg_temp.seed_user('11111111-1111-1111-1111-111111111113', 'player3@example.com', 'player', '鈴木 健');
-- リクルーター
select pg_temp.seed_user('22222222-2222-2222-2222-222222222221', 'coach1@example.com', 'recruiter', 'Coach Emily Carter');
select pg_temp.seed_user('22222222-2222-2222-2222-222222222222', 'coach2@example.com', 'recruiter', 'Coach Mark Davis');
select pg_temp.seed_user('22222222-2222-2222-2222-222222222223', 'coach3@example.com', 'recruiter', 'Coach Ryan Lee');

update public.profiles set display_name_en = 'Taro Yamada',
  bio = '神奈川県の高校2年生です。攻撃的なベースラインプレーが得意です。アメリカの大学でテニスと経営学を学びたいです。'
  where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set display_name_en = 'Hanako Sato',
  bio = 'ダブルスが得意なネットプレーヤーです。英語を勉強中です。'
  where id = '11111111-1111-1111-1111-111111111112';
update public.profiles set display_name_en = 'Ken Suzuki',
  bio = '左利きのサウスポー。全国大会ベスト16。'
  where id = '11111111-1111-1111-1111-111111111113';
update public.profiles set bio = 'Head coach of the women''s tennis team. Looking for international student-athletes.'
  where id = '22222222-2222-2222-2222-222222222221';
update public.profiles set bio = 'Assistant coach, men''s program. We have a strong history of Japanese players.'
  where id = '22222222-2222-2222-2222-222222222222';
update public.profiles set bio = 'New recruiter account (not yet verified).'
  where id = '22222222-2222-2222-2222-222222222223';

update public.player_profiles set gender = 'male', graduation_year = 2028, prefecture = '神奈川県',
  school = '湘南テニス高校（架空）', handedness = 'right', backhand = 'two', height_cm = 178, utr = 10.5,
  jta_ranking = 'U18 全日本ジュニア ベスト32', gpa = 3.6, english_test = 'TOEFL iBT 78',
  intended_major = 'Business', video_url = 'https://example.com/videos/taro-highlights',
  achievements = '2026 関東ジュニア 準優勝'
  where id = '11111111-1111-1111-1111-111111111111';
update public.player_profiles set gender = 'female', graduation_year = 2027, prefecture = '大阪府',
  school = '浪速学園高校（架空）', handedness = 'right', backhand = 'two', height_cm = 163, utr = 8.9,
  jta_ranking = '近畿ジュニア ダブルス優勝', gpa = 3.9, english_test = '英検2級',
  intended_major = 'Psychology', achievements = '2026 近畿ジュニア ダブルス優勝',
  allow_unverified_contact = true
  where id = '11111111-1111-1111-1111-111111111112';
update public.player_profiles set gender = 'male', graduation_year = 2027, prefecture = '福岡県',
  school = '博多スポーツ高校（架空）', handedness = 'left', backhand = 'one', height_cm = 182, utr = 11.8,
  itf_ranking = 640, gpa = 3.2, english_test = 'IELTS 6.0', intended_major = 'Sports Science',
  achievements = '全国高校総体 ベスト16'
  where id = '11111111-1111-1111-1111-111111111113';

update public.recruiter_profiles set university = 'Pacific Coast University (fictional)', division = 'NCAA D1',
  team = 'women', title = 'Head Coach', state = 'CA', website = 'https://example.com/pcu-tennis', verified = true
  where id = '22222222-2222-2222-2222-222222222221';
update public.recruiter_profiles set university = 'Midwest State College (fictional)', division = 'NCAA D2',
  team = 'men', title = 'Assistant Coach', state = 'OH', verified = true
  where id = '22222222-2222-2222-2222-222222222222';
update public.recruiter_profiles set university = 'Sunbelt Community College (fictional)', division = 'NJCAA',
  team = 'both', title = 'Recruiting Coordinator', state = 'TX', verified = false
  where id = '22222222-2222-2222-2222-222222222223';

insert into public.posts (author_id, body, video_url, created_at) values
  ('11111111-1111-1111-1111-111111111111', '関東ジュニアで準優勝しました！決勝のハイライト動画です。', 'https://example.com/videos/taro-final', now() - interval '2 days'),
  ('22222222-2222-2222-2222-222222222222', 'We are recruiting for Fall 2028. Japanese players with UTR 10+ are welcome to reach out!', null, now() - interval '1 day'),
  ('11111111-1111-1111-1111-111111111112', 'TOEFL の勉強を始めました。おすすめの勉強法があれば教えてください。', null, now() - interval '3 hours');

insert into public.conversations (id, player_id, recruiter_id, created_by, created_at) values
  ('33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', now() - interval '1 day');

insert into public.messages (conversation_id, sender_id, body, source_lang, translated_body, created_at) values
  ('33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222222',
   'Hi Taro, I watched your highlight video. Are you interested in playing for our team?', 'en',
   '[機械翻訳（モック）] こんにちは、タロウさん。ハイライト動画を見ました。私たちのチームでプレーすることに興味はありますか？',
   now() - interval '1 day'),
  ('33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   'ありがとうございます！とても興味があります。', 'ja',
   '[Machine translation (mock)] Thank you very much! I am very interested.',
   now() - interval '20 hours');

-- 鈴木 健（player3）は Midwest State College（coach2 の大学）と正式に契約済み。
-- 契約前に coach1（別の大学）とやり取りしていたが、契約後は coach1 からは送れない。
insert into public.conversations (id, player_id, recruiter_id, created_by, created_at) values
  ('33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111113',
   '22222222-2222-2222-2222-222222222221', '22222222-2222-2222-2222-222222222221', now() - interval '30 days');

insert into public.messages (conversation_id, sender_id, body, source_lang, translated_body, created_at) values
  ('33333333-3333-3333-3333-333333333332', '22222222-2222-2222-2222-222222222221',
   'Hi Ken, would you consider visiting our campus?', 'en',
   '[機械翻訳（モック）] こんにちは、ケンさん。キャンパス見学を検討してもらえますか？',
   now() - interval '30 days');

-- 契約の登録は運営が Studio で行う（ユーザーは書き込めない）
insert into public.player_commitments (player_id, university, signed_on) values
  ('11111111-1111-1111-1111-111111111113', 'Midwest State College (fictional)', current_date - 7);
