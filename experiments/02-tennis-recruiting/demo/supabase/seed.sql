-- =====================================================================
-- 公開デモの見本データ。大学・人物はすべて架空です。
-- 公開しているデモのアカウント（下の demo_logins）だけが password123 でログインできます。
-- 誰でも使える前提の値で、秘密ではありません。守りは migrations の public_demo が行います。
-- それ以外のアカウントは、誰も知らないランダムなパスワードです。
-- =====================================================================

-- ---------- 補助関数（seed 実行中だけ使う） ----------
create or replace function pg_temp.seed_user(uid uuid, email text, meta jsonb, app_meta jsonb default '{}'::jsonb)
returns void language plpgsql as $$
declare
  demo_logins text[] := array['coach.miller@pcu.example', 'd.kim@cascade.example', 'player04@demo.example', 'player16@demo.example', 'guardian16@demo.example'];
  pw text := case when email = any (demo_logins) then 'password123' else gen_random_uuid()::text || gen_random_uuid()::text end;
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', email,
    extensions.crypt(pw, extensions.gen_salt('bf', 10)), now(),
    '{"provider":"email","providers":["email"]}'::jsonb || app_meta, meta, now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text,
          jsonb_build_object('sub', uid::text, 'email', email, 'email_verified', true),
          'email', now(), now(), now());
end $$;

-- ---------- 大学（架空） ----------
insert into public.universities (id, name, name_ja, division, conference, state, city, email_domains, website, description_en, description_ja, roster_needs) values
('10000000-0000-0000-0000-000000000001', 'Pacific Coast University', 'パシフィック・コースト大学', 'NCAA D1', 'West Coast Athletic', 'CA', 'San Diego', '{pcu.example}', 'https://example.com/pcu',
 'A research university by the ocean with a nationally ranked tennis program.', '海沿いの研究大学。全米ランキング常連のテニス部があります。', 'Left-handed all-court players, UTR 11+'),
('10000000-0000-0000-0000-000000000002', 'Great Lakes State University', 'グレートレイクス州立大学', 'NCAA D1', 'Midwest Ten', 'MI', 'Ann Harbor', '{glsu.example}', 'https://example.com/glsu',
 'Strong academics and indoor tennis facilities for year-round training.', '学業の評価が高く、通年練習できる室内コートがあります。', 'Aggressive baseliners with strong academics (GPA 3.5+)'),
('10000000-0000-0000-0000-000000000003', 'Desert Sun University', 'デザートサン大学', 'NCAA D1', 'Southwest Athletic', 'AZ', 'Tempe Valley', '{dsu.example}', 'https://example.com/dsu',
 'Sunny weather, outdoor hard courts and a growing international roster.', '晴天が多く屋外ハードコート中心。留学生が増えています。', 'International players, doubles specialists'),
('10000000-0000-0000-0000-000000000004', 'Blue Ridge College', 'ブルーリッジ・カレッジ', 'NCAA D2', 'Appalachian', 'NC', 'Ashford', '{blueridge.example}', 'https://example.com/brc',
 'A small college focused on student-athlete development.', '学生アスリートの成長に力を入れる小規模校。', 'Counter punchers, UTR 9-11'),
('10000000-0000-0000-0000-000000000005', 'Lone Star Tech', 'ローンスター工科大学', 'NCAA D1', 'Texas Plains', 'TX', 'Lubbock Springs', '{lstech.example}', 'https://example.com/lst',
 'Engineering-focused university with a competitive men''s and women''s tennis team.', '工学系の大学。男女とも競争力のあるテニス部。', 'Serve-and-volley players'),
('10000000-0000-0000-0000-000000000006', 'New England Liberal Arts College', 'ニューイングランド・リベラルアーツ・カレッジ', 'NCAA D3', 'Colonial Coast', 'MA', 'Northfield', '{nelac.example}', 'https://example.com/nelac',
 'Top liberal arts academics with a supportive tennis community.', 'リベラルアーツの名門。温かいテニス部です。', 'Students with TOEFL 100+'),
('10000000-0000-0000-0000-000000000007', 'Florida Gulf University', 'フロリダ・ガルフ大学', 'NCAA D2', 'Sunshine', 'FL', 'Port Myers', '{fgu.example}', 'https://example.com/fgu',
 'Year-round outdoor tennis on the Gulf Coast.', 'メキシコ湾沿いで一年中屋外でプレーできます。', 'All-court players, UTR 10+'),
('10000000-0000-0000-0000-000000000008', 'Cascade Mountain University', 'カスケード・マウンテン大学', 'NAIA', 'Northwest', 'WA', 'Evergreen', '{cascade.example}', 'https://example.com/cmu',
 'NAIA program that recently started recruiting in Japan.', '最近日本からの選手のスカウトを始めた NAIA の大学。', 'First Japanese recruits welcome');

-- ---------- 管理者 ----------
select pg_temp.seed_user('00000000-0000-0000-0000-00000000a001', 'admin@demo.example',
  '{"display_name":"審査担当（Admin）","locale":"ja"}', '{"seed_admin":true}');

-- ---------- リクルーター ----------
select pg_temp.seed_user('20000000-0000-0000-0000-000000000001', 'coach.miller@pcu.example',
  '{"role":"recruiter","display_name":"Sarah Miller","title":"Head Coach","university_id":"10000000-0000-0000-0000-000000000001","locale":"en"}');
select pg_temp.seed_user('20000000-0000-0000-0000-000000000002', 'j.carter@glsu.example',
  '{"role":"recruiter","display_name":"James Carter","title":"Assistant Coach","university_id":"10000000-0000-0000-0000-000000000002","locale":"en"}');
select pg_temp.seed_user('20000000-0000-0000-0000-000000000003', 'm.lopez@dsu.example',
  '{"role":"recruiter","display_name":"Maria Lopez","title":"Head Coach","university_id":"10000000-0000-0000-0000-000000000003","locale":"en"}');
select pg_temp.seed_user('20000000-0000-0000-0000-000000000004', 'd.kim@cascade.example',
  '{"role":"recruiter","display_name":"Daniel Kim","title":"Head Coach","university_id":"10000000-0000-0000-0000-000000000008","locale":"en"}');

update public.recruiters set verification_status = 'approved', verified_at = now()
  where profile_id in ('20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003');
-- d.kim は審査中のまま（未認証リクルーターのデモ）

-- ---------- 選手（30人） ----------
-- 卒業予定年（高校）2027〜2030 と大学生を混ぜる。今日（2026-12）時点で
--   2027・2028 卒 → 解禁済み、2029・2030 卒 → 解禁前
do $$
declare
  last_ja text[] := array['佐藤','鈴木','高橋','田中','伊藤','渡辺','山本','中村','小林','加藤','吉田','山田','佐々木','山口','松本','井上','木村','林','清水','山崎','森','池田','橋本','阿部','石川','山下','中島','石井','小川','前田'];
  last_en text[] := array['Sato','Suzuki','Takahashi','Tanaka','Ito','Watanabe','Yamamoto','Nakamura','Kobayashi','Kato','Yoshida','Yamada','Sasaki','Yamaguchi','Matsumoto','Inoue','Kimura','Hayashi','Shimizu','Yamazaki','Mori','Ikeda','Hashimoto','Abe','Ishikawa','Yamashita','Nakajima','Ishii','Ogawa','Maeda'];
  first_ja text[] := array['蓮','陽菜','湊','結衣','大和','美咲','颯太','さくら','悠真','葵','翔','凛','海斗','芽依','陸','莉子','樹','花音','蒼','愛莉','律','心春','奏太','結菜','大翔','彩','健太','美月','拓海','楓'];
  first_en text[] := array['Ren','Hina','Minato','Yui','Yamato','Misaki','Sota','Sakura','Yuma','Aoi','Sho','Rin','Kaito','Mei','Riku','Riko','Itsuki','Kanon','Ao','Airi','Ritsu','Koharu','Kanata','Yuna','Hiroto','Aya','Kenta','Mizuki','Takumi','Kaede'];
  regions text[] := array['東京都','大阪府','神奈川県','兵庫県','愛知県','福岡県','北海道','千葉県','埼玉県','京都府'];
  styles public.play_style[] := array['aggressive_baseliner','counter_puncher','all_court','serve_and_volley']::public.play_style[];
  i int;
  uid uuid;
  gy int;
  lvl text;
  grd int;
  bdate date;
begin
  for i in 1..30 loop
    uid := ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid;
    -- 卒業年の割り振り：1-7→2027, 8-15→2028, 16-23→2029, 24-27→2030, 28-30→大学生（2025卒）
    if i <= 7 then gy := 2027; elsif i <= 15 then gy := 2028; elsif i <= 23 then gy := 2029; elsif i <= 27 then gy := 2030; else gy := 2025; end if;
    if gy = 2025 then lvl := 'university'; grd := 2;
    elsif gy = 2030 then lvl := 'junior_high'; grd := 3;
    else lvl := 'high_school'; grd := 3 - (gy - 2027); end if;
    -- 高校卒業年の前年の誕生日（4月〜翌3月生まれ）
    bdate := make_date(gy - 19, 4 + (i % 9), 1 + (i % 27));

    perform pg_temp.seed_user(uid, 'player' || lpad(i::text, 2, '0') || '@demo.example',
      jsonb_build_object(
        'role', 'player',
        'name_ja', last_ja[i] || ' ' || first_ja[i],
        'name_en', first_en[i] || ' ' || last_en[i],
        'birth_date', bdate,
        'school_level', lvl,
        'grade', grd,
        'grad_year', gy,
        'locale', 'ja'));

    update public.players set
      school_name = case when lvl = 'university' then '架空大学 ' || regions[1 + (i % 10)] || 'キャンパス' else '架空高校 ' || regions[1 + (i % 10)] end,
      region = regions[1 + (i % 10)],
      handedness = case when i % 4 = 0 then 'left'::public.handedness else 'right'::public.handedness end,
      play_style = styles[1 + (i % 4)],
      utr = round((8.5 + (i * 37 % 45) / 10.0)::numeric, 2),
      jta_rank = 5 + (i * 13 % 120),
      gpa = round((3.0 + (i * 7 % 10) / 10.0)::numeric, 2),
      toefl_ibt = case when i % 3 = 0 then null else 60 + (i * 11 % 45) end,
      ielts = case when i % 3 = 0 then 5.5 + (i % 3) * 0.5 else null end,
      eiken = case when i % 2 = 0 then '準1級' else '2級' end,
      bio_ja = 'アメリカの大学でテニスと勉強を両立したいです。得意なショットはフォアハンドです。',
      bio_en = 'I want to play college tennis in the U.S. while studying hard. My best shot is my forehand.',
      video_urls = array['https://example.com/videos/demo' || i],
      show_school = (i % 2 = 0),
      show_region = true,
      show_academics = (i % 5 <> 0),
      -- 25 は審査中（保護者あり）、26・27 は保護者待ち、30 は下書き（未提出）のデモ。それ以外は承認済み
      verification_status = case when i = 25 then 'under_review'::public.verification_status
                                 when i in (26, 27) then 'pending_guardian'::public.verification_status
                                 when i = 30 then 'draft'::public.verification_status
                                 else 'approved'::public.verification_status end,
      verified_at = case when i between 25 and 27 or i = 30 then null else now() - (i || ' days')::interval end
    where profile_id = uid;

    insert into public.player_results (player_id, tournament_name, held_on, category, result) values
      (uid, '全日本ジュニアテニス選手権（架空）', make_date(2026, 8, 10), 'U18', case when i % 3 = 0 then 'ベスト8' when i % 3 = 1 then 'ベスト16' else '準優勝' end),
      (uid, '関東ジュニア選手権（架空）', make_date(2026, 6, 20), 'U18', case when i % 2 = 0 then '優勝' else 'ベスト4' end);

    if i <> 30 and not (i between 25 and 27) then
      insert into public.identity_documents (owner_id, storage_path, status, reviewed_at)
        values (uid, uid || '/seed-id.png', 'approved', now());
    elsif i between 25 and 27 then
      insert into public.identity_documents (owner_id, storage_path, status)
        values (uid, uid || '/seed-id.png', 'under_review');
    end if;
  end loop;
end $$;

-- ---------- 保護者（未成年のデモ選手に紐づけ） ----------
-- player16（2029卒・未成年・承認済み）と player25（審査中）に保護者
insert into public.guardian_invitations (id, player_id, guardian_email, token, status)
values
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000016', 'guardian16@demo.example', 'seed-token-guardian16', 'sent'),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000025', 'guardian25@demo.example', 'seed-token-guardian25', 'sent');

select pg_temp.seed_user('50000000-0000-0000-0000-000000000016', 'guardian16@demo.example',
  '{"role":"guardian","display_name":"井上 恵子","invite_token":"seed-token-guardian16","locale":"ja"}');
select pg_temp.seed_user('50000000-0000-0000-0000-000000000025', 'guardian25@demo.example',
  '{"role":"guardian","display_name":"石川 浩","invite_token":"seed-token-guardian25","locale":"ja"}');

insert into public.identity_documents (owner_id, storage_path, status, reviewed_at) values
  ('50000000-0000-0000-0000-000000000016', '50000000-0000-0000-0000-000000000016/seed-id.png', 'approved', now()),
  ('50000000-0000-0000-0000-000000000025', '50000000-0000-0000-0000-000000000025/seed-id.png', 'under_review', null);

-- ---------- イベント ----------
insert into public.events (id, title, organizer_name, starts_at, ends_at, venue, city, description_ja, description_en, created_by) values
('60000000-0000-0000-0000-000000000001', 'ジャパン・カレッジ・ショーケース 2027 春', '日本ジュニアテニス振興会（架空）', '2027-03-20 09:00+09', '2027-03-21 17:00+09', '架空テニスガーデン', '兵庫県', '米国の大学コーチを招いたショーケース。試合形式でプレーを見てもらえます。', 'A showcase with U.S. college coaches. Players compete in match play.', '00000000-0000-0000-0000-00000000a001'),
('60000000-0000-0000-0000-000000000002', 'Tokyo Recruiting Camp', 'Next Step Tennis（架空）', '2027-05-03 10:00+09', '2027-05-04 16:00+09', '架空有明コート', '東京都', '2日間のキャンプ。英語での面談練習もあります。', 'A two-day camp including interview practice in English.', '20000000-0000-0000-0000-000000000001'),
('60000000-0000-0000-0000-000000000003', '九州ジュニア・ショーケース', '九州テニス育成クラブ（架空）', '2027-08-08 09:00+09', '2027-08-08 18:00+09', '架空博多の森コート', '福岡県', '九州の選手向けのショーケース。', 'A showcase for players in Kyushu.', '00000000-0000-0000-0000-00000000a001');

insert into public.event_participants (event_id, player_id)
select '60000000-0000-0000-0000-000000000001', ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid from generate_series(1, 12) i;
insert into public.event_participants (event_id, player_id)
select '60000000-0000-0000-0000-000000000002', ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid from generate_series(8, 20) i;
insert into public.event_participants (event_id, player_id)
select '60000000-0000-0000-0000-000000000003', ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid from generate_series(14, 24) i;

-- ---------- フォロー・ウォッチリスト ----------
insert into public.follows (follower_id, followee_id)
select '20000000-0000-0000-0000-000000000001', ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid from generate_series(1, 10) i;
insert into public.follows (follower_id, followee_id)
select ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid, '20000000-0000-0000-0000-000000000001' from generate_series(1, 6) i;

insert into public.university_follows (player_id, university_id)
select ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid, ('10000000-0000-0000-0000-00000000000' || (1 + i % 8))::uuid from generate_series(1, 24) i;

insert into public.watchlist_items (recruiter_id, player_id, note) values
('20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', 'Lefty, great net game'),
('20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000016', 'Watch at spring showcase. Contact opens 2027-06-15'),
('20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000009', 'Strong GPA');

-- ---------- 投稿 ----------
insert into public.posts (author_id, body, lang, created_at)
select ('30000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid,
       case when i % 2 = 0 then '関東ジュニアで優勝しました！次は全日本ジュニアに向けて練習します。'
            else '今日はサーブ練習を200本。ファーストサーブの確率が上がってきました。' end,
       'ja', now() - (i || ' hours')::interval
from generate_series(1, 20) i where i not between 25 and 27;

insert into public.posts (author_id, body, lang, created_at) values
('20000000-0000-0000-0000-000000000001', 'Excited to visit Japan for the spring showcase in March! Looking forward to meeting talented players.', 'en', now() - interval '30 minutes'),
('20000000-0000-0000-0000-000000000002', 'We are looking for student-athletes who value academics as much as tennis.', 'en', now() - interval '2 days');

-- ---------- 会話とメッセージ ----------
-- player04（2027卒・解禁済み）と PCU のコーチ：双方向のやり取り
insert into public.conversations (id, player_id, recruiter_id, created_by, created_at) values
('70000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', now() - interval '3 days'),
-- player16（2029卒・未成年・解禁前）から PCU のコーチへ：コーチは返信できない
('70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000016', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000016', now() - interval '1 day');

insert into public.messages (conversation_id, sender_id, body, body_lang, translated_body, created_at) values
('70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Hi! I watched your video. Your net game is impressive. Are you interested in Pacific Coast University?', 'en',
 '[日本語訳（モック）] こんにちは！動画を見ました。ネットプレーが素晴らしいですね。パシフィック・コースト大学に興味はありますか？', now() - interval '3 days'),
('70000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', 'ありがとうございます！とても興味があります。オンラインでお話しできますか？', 'ja',
 '[English (mock translation)] Thank you! I am very interested. Could we talk online?', now() - interval '2 days'),
('70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000016', 'はじめまして。春のショーケースに参加します。よろしくお願いします。', 'ja',
 '[English (mock translation)] Nice to meet you. I will join the spring showcase. Thank you.', now() - interval '1 day');

-- ---------- 契約済みの選手 ----------
-- player05（2027卒・成人・解禁済み）は PCU と契約済み。
--   PCU のコーチ（coach.miller）とはやり取りを続けられるが、
--   契約前に連絡してきた GLSU のコーチ（j.carter）は新しいメッセージを送れない
update public.players
  set committed_university_id = '10000000-0000-0000-0000-000000000001',
      committed_on = date '2026-11-12',
      committed_recorded_by = '00000000-0000-0000-0000-00000000a001'
  where profile_id = '30000000-0000-0000-0000-000000000005';

insert into public.conversations (id, player_id, recruiter_id, created_by, created_at) values
('70000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', now() - interval '40 days'),
('70000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', now() - interval '35 days');

insert into public.messages (conversation_id, sender_id, body, body_lang, translated_body, created_at) values
('70000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Congratulations on signing with Pacific Coast University! Let''s talk about your arrival schedule.', 'en',
 '[日本語訳（モック）] パシフィック・コースト大学との契約おめでとう！渡米のスケジュールについて話しましょう。', now() - interval '20 days'),
('70000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000005', 'ありがとうございます！8月上旬に渡米する予定です。', 'ja',
 '[English (mock translation)] Thank you! I plan to arrive in early August.', now() - interval '19 days'),
('70000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000002', 'Hi Yamato, we would love to have you visit Great Lakes State University.', 'en',
 '[日本語訳（モック）] こんにちは、ヤマトさん。ぜひグレートレイクス州立大学を見学に来てください。', now() - interval '35 days');
