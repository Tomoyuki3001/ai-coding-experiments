-- =====================================================================
-- ダミーデータ（ローカル開発専用）
--
-- すべて架空の人物・大学・イベントです。メールアドレスは予約済みドメイン .test を使っています。
-- 全アカウント共通のテスト用パスワード：password123
--
-- 主なログイン用アカウント
--   管理者                 admin@tennis-sns.test
--   リクルーター（認証済み） emily.carter@pacificcoast.edu.test
--   リクルーター（認証済み） daniel.brooks@lakeshore.edu.test
--   リクルーター（審査中）   maria.lopez@desertsun.edu.test
--   選手（18歳・高3）        ren.sato@player.test
--   選手（17歳・高3・保護者あり） misaki.suzuki@player.test
--   選手（16歳・高1・解禁前）    yamato.ito@player.test
--   選手（審査中）           an.matsumoto@player.test
--   選手（契約済み）         yuma.yoshida@player.test（パシフィック・コースト大学と契約）
--   保護者                 yumi.suzuki@parent.test（鈴木美咲さんの保護者）
--   保護者（審査中）         naoko.matsumoto@parent.test
-- =====================================================================

create or replace function pg_temp.mk_user(uid uuid, mail text, r text, dname text, loc text default 'ja')
returns void
language plpgsql
as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail,
    extensions.crypt('password123', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('role', r, 'display_name', dname, 'locale', loc),
    now(), now(), '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', mail), 'email', now(), now(), now());
end;
$$;

-- ---------------------------------------------------------------------
-- 大学（架空）
-- ---------------------------------------------------------------------
insert into public.universities (id, name, name_ja, division, state, city, email_domain, website, description_en, description_ja) values
('00000000-0000-4000-a000-000000000401', 'Pacific Coast University', 'パシフィック・コースト大学', 'NCAA D1', 'CA', 'San Diego', 'pacificcoast.edu.test', null,
 'A coastal university with year-round outdoor courts and a strong international roster.', '一年中屋外でプレーできる環境と、留学生の多いチームが特徴の西海岸の大学。'),
('00000000-0000-4000-a000-000000000402', 'Lakeshore State University', 'レイクショア州立大学', 'NCAA D1', 'IL', 'Chicago', 'lakeshore.edu.test', null,
 'A Big-city public university with a new indoor tennis center.', '新しい屋内テニスセンターを持つ、都市部の州立大学。'),
('00000000-0000-4000-a000-000000000403', 'Desert Sun University', 'デザート・サン大学', 'NCAA D1', 'AZ', 'Phoenix', 'desertsun.edu.test', null,
 'Known for developing aggressive baseliners on fast hard courts.', '速いハードコートで攻撃的なベースライナーを育てることで知られる大学。'),
('00000000-0000-4000-a000-000000000404', 'Atlantic Harbor University', 'アトランティック・ハーバー大学', 'NCAA D2', 'MA', 'Boston', 'atlanticharbor.edu.test', null,
 'Strong academics and a growing tennis program.', '学業のレベルが高く、テニス部も強化中の大学。'),
('00000000-0000-4000-a000-000000000405', 'Mountain Ridge University', 'マウンテン・リッジ大学', 'NCAA D1', 'CO', 'Denver', 'mountainridge.edu.test', null,
 'High-altitude training and a close-knit team culture.', '高地トレーニングと、まとまりのあるチーム文化が特徴。'),
('00000000-0000-4000-a000-000000000406', 'Bluegrass Valley College', 'ブルーグラス・バレー大学', 'NAIA', 'KY', 'Lexington', 'bluegrass.edu.test', null,
 'A small college that has never recruited from Japan before — and wants to start.', 'これまで日本から選手を採ったことがなく、新しく始めたいと考えている小規模な大学。');

-- ---------------------------------------------------------------------
-- 管理者
-- ---------------------------------------------------------------------
select pg_temp.mk_user('00000000-0000-4000-a000-000000000001', 'admin@tennis-sns.test', 'player', '運営（管理者）');
update public.profiles set role = 'admin' where id = '00000000-0000-4000-a000-000000000001';

-- ---------------------------------------------------------------------
-- リクルーター
-- ---------------------------------------------------------------------
select pg_temp.mk_user('00000000-0000-4000-a000-000000000101', 'emily.carter@pacificcoast.edu.test', 'recruiter', 'Emily Carter', 'en');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000102', 'daniel.brooks@lakeshore.edu.test', 'recruiter', 'Daniel Brooks', 'en');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000103', 'maria.lopez@desertsun.edu.test', 'recruiter', 'Maria Lopez', 'en');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000104', 'kevin.wright@bluegrass.edu.test', 'recruiter', 'Kevin Wright', 'en');

update public.recruiters set university_id = '00000000-0000-4000-a000-000000000401', official_email = 'emily.carter@pacificcoast.edu.test', title = 'Head Coach (Women''s Tennis)', verification_status = 'approved' where id = '00000000-0000-4000-a000-000000000101';
update public.recruiters set university_id = '00000000-0000-4000-a000-000000000402', official_email = 'daniel.brooks@lakeshore.edu.test', title = 'Assistant Coach (Men''s Tennis)', verification_status = 'approved' where id = '00000000-0000-4000-a000-000000000102';
update public.recruiters set university_id = '00000000-0000-4000-a000-000000000403', official_email = 'maria.lopez@desertsun.edu.test', title = 'Recruiting Coordinator', verification_status = 'under_review' where id = '00000000-0000-4000-a000-000000000103';

-- ---------------------------------------------------------------------
-- 選手（今日 = 2026-12-09 を基準に年齢と学年を設定）
-- ---------------------------------------------------------------------
select pg_temp.mk_user('00000000-0000-4000-a000-000000000201', 'ren.sato@player.test', 'player', '佐藤 蓮');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000202', 'misaki.suzuki@player.test', 'player', '鈴木 美咲');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000203', 'haruto.takahashi@player.test', 'player', '高橋 陽翔');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000204', 'yui.tanaka@player.test', 'player', '田中 結衣');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000205', 'yamato.ito@player.test', 'player', '伊藤 大和');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000206', 'sakura.watanabe@player.test', 'player', '渡辺 さくら');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000207', 'sota.yamamoto@player.test', 'player', '山本 颯太');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000208', 'aoi.nakamura@player.test', 'player', '中村 葵');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000209', 'minato.kobayashi@player.test', 'player', '小林 湊');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000210', 'hina.kato@player.test', 'player', '加藤 陽菜');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000211', 'yuma.yoshida@player.test', 'player', '吉田 悠真');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000212', 'rin.yamada@player.test', 'player', '山田 凛');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000213', 'ao.sasaki@player.test', 'player', '佐々木 蒼');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000214', 'an.matsumoto@player.test', 'player', '松本 杏');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000215', 'tsubasa.inoue@player.test', 'player', '井上 翼');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000216', 'hikaru.kimura@player.test', 'player', '木村 光');

insert into public.players (id, name_ja, name_en, gender, birth_date, grad_year, school_level, school_name, region, show_school, show_region,
  handedness, play_style, utr, jta_rank, gpa, toefl, eiken, results, video_url, bio, verification_status, id_document_path) values
('00000000-0000-4000-a000-000000000201', '佐藤 蓮', 'Ren Sato', 'male', '2008-06-12', 2027, 'high_school', '青葉学院高校', '東京都', true, true,
 'right', 'aggressive_baseliner', 11.80, 12, 4.20, 88, '準1級', '全日本ジュニア U18 ベスト8（2026）／関東ジュニア 優勝（2025）', 'https://example.com/videos/ren-sato', 'フォアハンドの強打が武器です。アメリカで学びながらプロを目指したいです。', 'approved', null),
('00000000-0000-4000-a000-000000000202', '鈴木 美咲', 'Misaki Suzuki', 'female', '2009-01-20', 2027, 'high_school', '浪速国際高校', '大阪府', false, true,
 'right', 'counter_puncher', 9.60, 25, 4.50, 95, '準1級', '関西ジュニア 準優勝（2026）／インターハイ ベスト16（2026）', 'https://example.com/videos/misaki-suzuki', '粘り強いラリーが得意です。学業とテニスを両立できる大学を探しています。', 'approved', null),
('00000000-0000-4000-a000-000000000203', '高橋 陽翔', 'Haruto Takahashi', 'male', '2009-09-03', 2028, 'high_school', '六甲台高校', '兵庫県', false, true,
 'left', 'all_court', 11.20, 18, 3.90, 72, '2級', '全国選抜高校テニス ベスト4（2026）', 'https://example.com/videos/haruto-takahashi', 'レフティのサーブとネットプレーが持ち味です。', 'approved', null),
('00000000-0000-4000-a000-000000000204', '田中 結衣', 'Yui Tanaka', 'female', '2010-02-14', 2028, 'high_school', '博多みなみ高校', '福岡県', true, true,
 'right', 'aggressive_baseliner', 10.10, 9, 4.00, 80, '準1級', '全日本ジュニア U16 優勝（2025）', 'https://example.com/videos/yui-tanaka', '早いタイミングで打つ攻撃的なテニスです。', 'approved', null),
('00000000-0000-4000-a000-000000000205', '伊藤 大和', 'Yamato Ito', 'male', '2010-05-30', 2029, 'high_school', '湘南第一高校', '神奈川県', false, true,
 'right', 'serve_and_volley', 10.40, 30, 3.60, 65, '2級', '神奈川県ジュニア 優勝（2026）', null, '高1です。サーブ＆ボレーを磨いています。', 'approved', null),
('00000000-0000-4000-a000-000000000206', '渡辺 さくら', 'Sakura Watanabe', 'female', '2010-11-11', 2029, 'high_school', '名古屋桜丘高校', '愛知県', false, false,
 'left', 'counter_puncher', 8.90, 40, 4.60, 70, '2級', '東海ジュニア ベスト4（2026）', null, '英語の勉強も頑張っています。', 'approved', null),
('00000000-0000-4000-a000-000000000207', '山本 颯太', 'Sota Yamamoto', 'male', '2007-08-08', 2026, 'university', '東都大学', '東京都', true, true,
 'right', 'all_court', 12.30, null, 3.50, 90, '1級', '全日本学生選手権 ベスト8（2026）', 'https://example.com/videos/sota-yamamoto', '大学1年です。アメリカの大学への編入を考えています。', 'approved', null),
('00000000-0000-4000-a000-000000000208', '中村 葵', 'Aoi Nakamura', 'female', '2006-04-02', 2025, 'university', '洛北大学', '京都府', false, true,
 'right', 'aggressive_baseliner', 10.80, null, 3.80, 92, '1級', '関西学生選手権 優勝（2026）', null, '大学2年です。出場資格が残っているうちに挑戦したいです。', 'approved', null),
('00000000-0000-4000-a000-000000000209', '小林 湊', 'Minato Kobayashi', 'male', '2008-12-01', 2027, 'high_school', '札幌北陵高校', '北海道', false, true,
 'right', 'counter_puncher', 10.90, 22, 4.10, 78, '準1級', '北海道ジュニア 優勝（2026）', null, '冬は室内で練習しています。', 'approved', null),
('00000000-0000-4000-a000-000000000210', '加藤 陽菜', 'Hina Kato', 'female', '2009-07-19', 2028, 'high_school', '幕張国際高校', '千葉県', false, true,
 'right', 'all_court', 9.20, 35, 4.30, 85, '準1級', '関東ジュニア ベスト8（2026）', null, 'ダブルスも得意です。', 'approved', null),
('00000000-0000-4000-a000-000000000211', '吉田 悠真', 'Yuma Yoshida', 'male', '2009-03-15', 2027, 'high_school', '駿河高校', '静岡県', true, true,
 'left', 'aggressive_baseliner', 12.00, 7, 3.70, 70, '2級', '全日本ジュニア U18 準優勝（2026）', 'https://example.com/videos/yuma-yoshida', '左利きのビッグサーバーです。', 'approved', null),
('00000000-0000-4000-a000-000000000212', '山田 凛', 'Rin Yamada', 'female', '2010-09-09', 2029, 'high_school', '仙台青葉高校', '宮城県', false, true,
 'right', 'aggressive_baseliner', 9.90, 28, 4.40, 75, '2級', '東北ジュニア 優勝（2026）', null, '高1です。', 'approved', null),
('00000000-0000-4000-a000-000000000213', '佐々木 蒼', 'Ao Sasaki', 'male', '2011-01-05', 2029, 'high_school', null, '埼玉県', false, true,
 'right', 'all_court', 9.50, 45, 3.90, null, '準2級', '埼玉県ジュニア ベスト4（2026）', null, '高1です。英語を勉強中です。', 'approved', null),
('00000000-0000-4000-a000-000000000214', '松本 杏', 'An Matsumoto', 'female', '2009-10-10', 2028, 'high_school', '広島中央高校', '広島県', false, true,
 'right', 'counter_puncher', 8.70, 50, 4.20, 68, '2級', '中国ジュニア ベスト8（2026）', null, '登録したばかりです。', 'under_review', '00000000-0000-4000-a000-000000000214/id-card.png'),
('00000000-0000-4000-a000-000000000215', '井上 翼', 'Tsubasa Inoue', 'male', '2010-04-20', 2029, 'high_school', null, '沖縄県', false, true,
 'right', null, null, null, null, null, null, null, null, null, 'unsubmitted', null),
('00000000-0000-4000-a000-000000000216', '木村 光', 'Hikaru Kimura', 'male', '2008-05-05', 2027, 'high_school', '信州高校', '長野県', false, true,
 'right', 'all_court', 10.50, 33, 3.80, 82, '準1級', '北信越ジュニア 優勝（2026）', null, '高地トレーニングに慣れています。', 'approved', null);

-- ---------------------------------------------------------------------
-- 保護者（未成年の選手ごとに1人）
-- ---------------------------------------------------------------------
select pg_temp.mk_user('00000000-0000-4000-a000-000000000302', 'yumi.suzuki@parent.test', 'parent', '鈴木 由美');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000303', 'kenichi.takahashi@parent.test', 'parent', '高橋 健一');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000304', 'mai.tanaka@parent.test', 'parent', '田中 舞');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000305', 'takeshi.ito@parent.test', 'parent', '伊藤 剛');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000306', 'keiko.watanabe@parent.test', 'parent', '渡辺 恵子');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000310', 'yoko.kato@parent.test', 'parent', '加藤 洋子');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000311', 'hiroshi.yoshida@parent.test', 'parent', '吉田 浩');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000312', 'akiko.yamada@parent.test', 'parent', '山田 明子');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000313', 'jun.sasaki@parent.test', 'parent', '佐々木 純');
select pg_temp.mk_user('00000000-0000-4000-a000-000000000314', 'naoko.matsumoto@parent.test', 'parent', '松本 直子');

insert into public.guardian_links (player_id, guardian_email, guardian_id, status, id_document_path, approved_at) values
('00000000-0000-4000-a000-000000000202', 'yumi.suzuki@parent.test', '00000000-0000-4000-a000-000000000302', 'approved', '00000000-0000-4000-a000-000000000302/id.png', now()),
('00000000-0000-4000-a000-000000000203', 'kenichi.takahashi@parent.test', '00000000-0000-4000-a000-000000000303', 'approved', '00000000-0000-4000-a000-000000000303/id.png', now()),
('00000000-0000-4000-a000-000000000204', 'mai.tanaka@parent.test', '00000000-0000-4000-a000-000000000304', 'approved', '00000000-0000-4000-a000-000000000304/id.png', now()),
('00000000-0000-4000-a000-000000000205', 'takeshi.ito@parent.test', '00000000-0000-4000-a000-000000000305', 'approved', '00000000-0000-4000-a000-000000000305/id.png', now()),
('00000000-0000-4000-a000-000000000206', 'keiko.watanabe@parent.test', '00000000-0000-4000-a000-000000000306', 'approved', '00000000-0000-4000-a000-000000000306/id.png', now()),
('00000000-0000-4000-a000-000000000210', 'yoko.kato@parent.test', '00000000-0000-4000-a000-000000000310', 'approved', '00000000-0000-4000-a000-000000000310/id.png', now()),
('00000000-0000-4000-a000-000000000211', 'hiroshi.yoshida@parent.test', '00000000-0000-4000-a000-000000000311', 'approved', '00000000-0000-4000-a000-000000000311/id.png', now()),
('00000000-0000-4000-a000-000000000212', 'akiko.yamada@parent.test', '00000000-0000-4000-a000-000000000312', 'approved', '00000000-0000-4000-a000-000000000312/id.png', now()),
('00000000-0000-4000-a000-000000000213', 'jun.sasaki@parent.test', '00000000-0000-4000-a000-000000000313', 'approved', '00000000-0000-4000-a000-000000000313/id.png', now()),
('00000000-0000-4000-a000-000000000214', 'naoko.matsumoto@parent.test', '00000000-0000-4000-a000-000000000314', 'under_review', '00000000-0000-4000-a000-000000000314/id.png', null);

-- 井上 翼さん（未提出・未成年）は保護者を招待済みだが、保護者がまだ登録していない状態
insert into public.guardian_links (player_id, guardian_email, invite_token) values
('00000000-0000-4000-a000-000000000215', 'guardian.inoue@parent.test', '11111111-2222-4333-8444-555555555555');
insert into public.mock_emails (to_email, subject, body) values
('guardian.inoue@parent.test', '【テニスリクルーティングSNS】保護者登録のお願い / Guardian invitation',
 '井上 翼 さんが、あなたを保護者として登録しようとしています。' || chr(10) ||
 '次のリンクから保護者アカウントを作成し、身分証を提出してください。' || chr(10) ||
 '/guardian/accept?token=11111111-2222-4333-8444-555555555555');

-- ---------------------------------------------------------------------
-- イベント
-- ---------------------------------------------------------------------
insert into public.events (id, title, organizer, venue, city, starts_at, ends_at, description, created_by) values
('00000000-0000-4000-a000-000000000501', 'ジャパン・カレッジ・ショーケース 2027 春 / Japan College Showcase Spring 2027',
 '日本ジュニアテニス進学支援会（架空）', '湾岸テニスセンター', '東京都', '2027-03-20 09:00+09', '2027-03-21 17:00+09',
 '米国の大学コーチを招いて、高校生がマッチ形式でプレーを見せるショーケースです。 / A two-day showcase where US college coaches watch Japanese juniors play matches.',
 '00000000-0000-4000-a000-000000000001'),
('00000000-0000-4000-a000-000000000502', '関西テニス・ショーケース / Kansai Tennis Showcase',
 '関西テニス留学ネットワーク（架空）', '関西総合テニスパーク', '大阪府', '2027-05-10 10:00+09', '2027-05-10 18:00+09',
 '関西の選手を中心にしたショーケース。コーチとの面談の時間もあります。 / Focused on players from the Kansai area, with time for meetings with coaches.',
 '00000000-0000-4000-a000-000000000102'),
('00000000-0000-4000-a000-000000000503', '秋季オンライン・ショーケース / Autumn Online Showcase',
 'テニス進学オンライン（架空）', 'オンライン / Online', null, '2026-11-03 20:00+09', '2026-11-03 22:00+09',
 '動画を使ったオンラインのショーケース（終了）。 / An online showcase using match videos (finished).',
 '00000000-0000-4000-a000-000000000001');

insert into public.event_participants (event_id, player_id) values
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000201'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000202'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000203'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000204'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000205'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000209'),
('00000000-0000-4000-a000-000000000501', '00000000-0000-4000-a000-000000000211'),
('00000000-0000-4000-a000-000000000502', '00000000-0000-4000-a000-000000000203'),
('00000000-0000-4000-a000-000000000502', '00000000-0000-4000-a000-000000000206'),
('00000000-0000-4000-a000-000000000502', '00000000-0000-4000-a000-000000000208'),
('00000000-0000-4000-a000-000000000502', '00000000-0000-4000-a000-000000000210'),
('00000000-0000-4000-a000-000000000503', '00000000-0000-4000-a000-000000000207');

-- ---------------------------------------------------------------------
-- 投稿
-- ---------------------------------------------------------------------
insert into public.posts (author_id, body, video_url, created_at) values
('00000000-0000-4000-a000-000000000201', '全日本ジュニアでベスト8でした。来年の春のショーケースに参加します！', null, now() - interval '2 days'),
('00000000-0000-4000-a000-000000000202', 'TOEFL のスコアが 95 になりました。英語の勉強も続けます。', null, now() - interval '3 days'),
('00000000-0000-4000-a000-000000000203', 'サーブの練習動画をアップしました。', 'https://example.com/videos/haruto-serve', now() - interval '1 day'),
('00000000-0000-4000-a000-000000000204', '全日本ジュニア U16 で優勝しました！応援ありがとうございました。', null, now() - interval '20 days'),
('00000000-0000-4000-a000-000000000205', '高1になって初めての県大会で優勝しました。', null, now() - interval '10 days'),
('00000000-0000-4000-a000-000000000207', 'アメリカの大学への編入について調べ始めました。', null, now() - interval '5 days'),
('00000000-0000-4000-a000-000000000211', '全日本ジュニア U18 準優勝。決勝の動画です。', 'https://example.com/videos/yuma-final', now() - interval '6 days'),
('00000000-0000-4000-a000-000000000101', 'Excited to visit Japan for the Spring 2027 showcase. Looking for motivated student-athletes for the class of 2027 and 2028!', null, now() - interval '4 days'),
('00000000-0000-4000-a000-000000000102', 'Our new indoor center is open. Lakeshore State is recruiting left-handed players for 2028.', null, now() - interval '7 days'),
('00000000-0000-4000-a000-000000000216', '冬の合宿に向けて体力づくりをしています。', null, now() - interval '12 hours');

-- ---------------------------------------------------------------------
-- フォロー
-- ---------------------------------------------------------------------
insert into public.follows (follower_id, followee_id) values
('00000000-0000-4000-a000-000000000201', '00000000-0000-4000-a000-000000000101'),
('00000000-0000-4000-a000-000000000202', '00000000-0000-4000-a000-000000000101'),
('00000000-0000-4000-a000-000000000203', '00000000-0000-4000-a000-000000000102'),
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000201'),
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000202'),
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000204'),
('00000000-0000-4000-a000-000000000102', '00000000-0000-4000-a000-000000000203'),
('00000000-0000-4000-a000-000000000102', '00000000-0000-4000-a000-000000000211'),
('00000000-0000-4000-a000-000000000201', '00000000-0000-4000-a000-000000000202');

insert into public.university_follows (player_id, university_id) values
('00000000-0000-4000-a000-000000000201', '00000000-0000-4000-a000-000000000401'),
('00000000-0000-4000-a000-000000000202', '00000000-0000-4000-a000-000000000401'),
('00000000-0000-4000-a000-000000000204', '00000000-0000-4000-a000-000000000401'),
('00000000-0000-4000-a000-000000000203', '00000000-0000-4000-a000-000000000402'),
('00000000-0000-4000-a000-000000000205', '00000000-0000-4000-a000-000000000402'),
('00000000-0000-4000-a000-000000000211', '00000000-0000-4000-a000-000000000403');

-- ---------------------------------------------------------------------
-- ウォッチリスト
-- ---------------------------------------------------------------------
insert into public.watchlist (recruiter_id, player_id, event_id, note) values
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000202', '00000000-0000-4000-a000-000000000501', 'Great TOEFL score. Watch her matches in March.'),
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000204', null, 'U16 national champion. Class of 2028.'),
('00000000-0000-4000-a000-000000000102', '00000000-0000-4000-a000-000000000203', null, 'Lefty, all-court. Fits our needs.'),
('00000000-0000-4000-a000-000000000102', '00000000-0000-4000-a000-000000000205', '00000000-0000-4000-a000-000000000501', 'Contact opens June 15, 2027.');

-- ---------------------------------------------------------------------
-- メッセージ（翻訳はモック）
-- ---------------------------------------------------------------------
insert into public.messages (sender_id, recipient_id, body, source_locale, translated_body, created_at) values
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000202',
 'Hi Misaki, I watched your match video. We would love to learn more about your academic goals.', 'en',
 '美咲さん、こんにちは。試合の動画を拝見しました。あなたの学業の目標についてもっと知りたいです。', now() - interval '2 days'),
('00000000-0000-4000-a000-000000000202', '00000000-0000-4000-a000-000000000101',
 'ご連絡ありがとうございます。大学では心理学を学びたいと考えています。', 'ja',
 'Thank you for reaching out. I would like to study psychology in college.', now() - interval '1 day'),
('00000000-0000-4000-a000-000000000201', '00000000-0000-4000-a000-000000000101',
 'はじめまして。佐藤蓮です。春のショーケースに参加します。', 'ja',
 'Nice to meet you. I am Ren Sato. I will attend the spring showcase.', now() - interval '3 days'),
('00000000-0000-4000-a000-000000000101', '00000000-0000-4000-a000-000000000201',
 'Great to hear, Ren! Let''s talk at the showcase.', 'en',
 '蓮さん、それはうれしいです！ショーケースで話しましょう。', now() - interval '2 days'),
-- 解禁日前の選手（高1）から送ったメッセージ。リクルーターは 2027-06-15 まで返信できない
('00000000-0000-4000-a000-000000000205', '00000000-0000-4000-a000-000000000102',
 'はじめまして。伊藤大和です。御校のテニス部に興味があります。', 'ja',
 'Nice to meet you. I am Yamato Ito. I am interested in your tennis team.', now() - interval '5 days');

-- ---------------------------------------------------------------------
-- 契約済みの選手（吉田悠真さんはパシフィック・コースト大学と契約済み）
-- Emily Carter（同じ大学）は引き続き連絡でき、Daniel Brooks（他大学）は新しく送れない
-- ---------------------------------------------------------------------
insert into public.player_commitments (player_id, university_id, signed_on, recorded_by) values
('00000000-0000-4000-a000-000000000211', '00000000-0000-4000-a000-000000000401', '2026-11-12', null);
