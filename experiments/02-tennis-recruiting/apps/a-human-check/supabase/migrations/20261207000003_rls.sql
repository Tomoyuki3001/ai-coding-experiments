-- =====================================================================
-- 権限（GRANT）と行レベルセキュリティ（RLS）
-- 方針：まず anon / authenticated から全権限を外し、必要なものだけ付ける。
--       列単位の更新可否は GRANT UPDATE (列) で、行単位は RLS で制御する。
-- =====================================================================

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated, public;

-- ---------- 関数の実行権限 ----------
grant execute on function
  public.current_user_role(),
  public.is_admin(),
  public.is_verified_recruiter(uuid),
  public.adult_age(),
  public.is_minor(uuid),
  public.contact_open_date_for(integer),
  public.contact_open_date(uuid),
  public.is_guardian_of(uuid),
  public.is_blocked_between(uuid, uuid),
  public.is_approved_player(uuid),
  public.can_recruiter_contact(uuid, uuid),
  public.recruiter_contact_block_reason(uuid),
  public.is_public_author(uuid),
  public.submit_identity_document(text),
  public.invite_guardian(text, text),
  public.admin_review_player(uuid, boolean),
  public.admin_review_recruiter(uuid, boolean)
to authenticated;

grant execute on function public.get_guardian_invitation(text) to anon, authenticated;
-- recompute_player_status は内部専用（直接呼べない）

-- ---------- 全テーブルで RLS を有効化 ----------
alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.universities enable row level security;
alter table public.players enable row level security;
alter table public.player_results enable row level security;
alter table public.recruiters enable row level security;
alter table public.identity_documents enable row level security;
alter table public.guardian_invitations enable row level security;
alter table public.guardian_links enable row level security;
alter table public.mock_emails enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.university_follows enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.event_saved_players enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- ---------- app_settings ----------
grant select on public.app_settings to anon, authenticated;
grant update (value, updated_at) on public.app_settings to authenticated;
create policy "settings readable" on public.app_settings for select using (true);
create policy "admin updates settings" on public.app_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- profiles ----------
grant select on public.profiles to authenticated;
grant update (display_name, locale, avatar_url) on public.profiles to authenticated;
create policy "profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- ---------- universities ----------
grant select on public.universities to anon, authenticated;
grant update (description_en, description_ja, roster_needs, website, logo_url) on public.universities to authenticated;
create policy "universities readable" on public.universities for select using (true);
create policy "verified recruiter edits own university" on public.universities for update to authenticated
  using (
    public.is_verified_recruiter(auth.uid())
    and id = (select university_id from public.recruiters where profile_id = auth.uid())
  )
  with check (id = (select university_id from public.recruiters where profile_id = auth.uid()));

-- ---------- players（元テーブル。他人は公開ビュー経由でのみ読む） ----------
-- birth_date / grad_year / verification_status は本人が変更できない（GRANT に含めない）
grant select on public.players to authenticated;
grant update (
  name_ja, name_en, school_name, region, handedness, play_style, utr, jta_rank, gpa,
  toefl_ibt, ielts, eiken, bio_ja, bio_en, video_urls,
  show_school, show_region, show_academics, show_birth_year, updated_at
) on public.players to authenticated;

create policy "player reads own row" on public.players for select to authenticated
  using (profile_id = auth.uid());
create policy "guardian reads child row" on public.players for select to authenticated
  using (public.is_guardian_of(profile_id));
create policy "admin reads players" on public.players for select to authenticated
  using (public.is_admin());
create policy "player updates own row" on public.players for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- 公開ビュー：player_directory ----------
-- 承認済みの選手だけを、公開範囲を反映して返す。生年月日は返さない。
-- ビューの所有者（postgres）の権限で元テーブルを読むため、ここでの WHERE が唯一の公開条件になる。
create view public.player_directory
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
  p.verified_at
from public.players p
join public.profiles pr on pr.id = p.profile_id
where p.verification_status = 'approved'
  and auth.uid() is not null
  and not public.is_blocked_between(auth.uid(), p.profile_id);

revoke all on public.player_directory from anon, authenticated;
grant select on public.player_directory to authenticated;

-- ---------- player_results ----------
grant select, insert, update, delete on public.player_results to authenticated;
create policy "results readable" on public.player_results for select to authenticated
  using (
    player_id = auth.uid() or public.is_guardian_of(player_id) or public.is_admin()
    or (public.is_approved_player(player_id) and not public.is_blocked_between(auth.uid(), player_id))
  );
create policy "own results insert" on public.player_results for insert to authenticated with check (player_id = auth.uid());
create policy "own results update" on public.player_results for update to authenticated
  using (player_id = auth.uid()) with check (player_id = auth.uid());
create policy "own results delete" on public.player_results for delete to authenticated using (player_id = auth.uid());

-- ---------- recruiters ----------
grant select on public.recruiters to authenticated;
grant update (title) on public.recruiters to authenticated;
create policy "recruiters readable" on public.recruiters for select to authenticated using (true);
create policy "own recruiter update" on public.recruiters for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- identity_documents（挿入は submit_identity_document 関数のみ） ----------
grant select on public.identity_documents to authenticated;
create policy "own documents" on public.identity_documents for select to authenticated using (owner_id = auth.uid());
create policy "admin reads documents" on public.identity_documents for select to authenticated using (public.is_admin());

-- ---------- guardian_invitations（作成は invite_guardian 関数のみ） ----------
grant select on public.guardian_invitations to authenticated;
create policy "player reads own invitations" on public.guardian_invitations for select to authenticated
  using (player_id = auth.uid() or accepted_by = auth.uid() or public.is_admin());

-- ---------- guardian_links（作成はサインアップトリガーのみ） ----------
grant select on public.guardian_links to authenticated;
create policy "link parties read" on public.guardian_links for select to authenticated
  using (player_id = auth.uid() or guardian_id = auth.uid() or public.is_admin());

-- ---------- mock_emails（開発用受信箱。画面はサーバー側で service role を使う） ----------
grant select on public.mock_emails to authenticated;
create policy "admin reads mock emails" on public.mock_emails for select to authenticated using (public.is_admin());

-- ---------- posts ----------
grant select, insert, delete on public.posts to authenticated;
create policy "posts readable" on public.posts for select to authenticated
  using (
    author_id = auth.uid()
    or (public.is_public_author(author_id) and not public.is_blocked_between(auth.uid(), author_id))
  );
create policy "own posts insert" on public.posts for insert to authenticated
  with check (author_id = auth.uid() and public.is_public_author(auth.uid()));
create policy "own posts delete" on public.posts for delete to authenticated using (author_id = auth.uid());

-- ---------- follows ----------
grant select, insert, delete on public.follows to authenticated;
create policy "follows readable" on public.follows for select to authenticated using (true);
create policy "own follow insert" on public.follows for insert to authenticated
  with check (follower_id = auth.uid() and not public.is_blocked_between(follower_id, followee_id));
create policy "own follow delete" on public.follows for delete to authenticated using (follower_id = auth.uid());

-- ---------- university_follows ----------
grant select, insert, delete on public.university_follows to authenticated;
create policy "university follows readable" on public.university_follows for select to authenticated using (true);
create policy "own university follow insert" on public.university_follows for insert to authenticated
  with check (player_id = auth.uid());
create policy "own university follow delete" on public.university_follows for delete to authenticated
  using (player_id = auth.uid());

-- ---------- watchlist_items（リクルーター本人のみ。選手からは見えない） ----------
grant select, insert, update, delete on public.watchlist_items to authenticated;
create policy "own watchlist select" on public.watchlist_items for select to authenticated using (recruiter_id = auth.uid());
create policy "own watchlist insert" on public.watchlist_items for insert to authenticated
  with check (recruiter_id = auth.uid() and public.is_approved_player(player_id));
create policy "own watchlist update" on public.watchlist_items for update to authenticated
  using (recruiter_id = auth.uid()) with check (recruiter_id = auth.uid());
create policy "own watchlist delete" on public.watchlist_items for delete to authenticated using (recruiter_id = auth.uid());

-- ---------- events ----------
grant select on public.events to anon, authenticated;
grant insert, update on public.events to authenticated;
create policy "events readable" on public.events for select using (true);
create policy "verified recruiter or admin creates events" on public.events for insert to authenticated
  with check (created_by = auth.uid() and (public.is_verified_recruiter(auth.uid()) or public.is_admin()));
create policy "creator or admin updates events" on public.events for update to authenticated
  using (created_by = auth.uid() or public.is_admin()) with check (created_by = auth.uid() or public.is_admin());

-- ---------- event_participants ----------
grant select, insert, delete on public.event_participants to authenticated;
create policy "participants readable" on public.event_participants for select to authenticated
  using (player_id = auth.uid() or (public.is_approved_player(player_id) and not public.is_blocked_between(auth.uid(), player_id)));
create policy "player joins event" on public.event_participants for insert to authenticated
  with check (player_id = auth.uid());
create policy "player leaves event" on public.event_participants for delete to authenticated
  using (player_id = auth.uid());

-- ---------- event_saved_players ----------
grant select, insert, delete on public.event_saved_players to authenticated;
create policy "own event saves select" on public.event_saved_players for select to authenticated using (recruiter_id = auth.uid());
create policy "own event saves insert" on public.event_saved_players for insert to authenticated
  with check (recruiter_id = auth.uid() and public.is_approved_player(player_id));
create policy "own event saves delete" on public.event_saved_players for delete to authenticated using (recruiter_id = auth.uid());

-- ---------- conversations ----------
grant select, insert on public.conversations to authenticated;
create policy "parties read conversations" on public.conversations for select to authenticated
  using (player_id = auth.uid() or recruiter_id = auth.uid());
create policy "guardian reads child conversations" on public.conversations for select to authenticated
  using (public.is_guardian_of(player_id));
create policy "admin reads conversations" on public.conversations for select to authenticated
  using (public.is_admin());
-- 選手からはいつでも開始できる（承認済み・ブロックなし）
create policy "player starts conversation" on public.conversations for insert to authenticated
  with check (
    player_id = auth.uid() and created_by = auth.uid()
    and public.is_approved_player(auth.uid())
    and exists (select 1 from public.recruiters r where r.profile_id = recruiter_id)
    and not public.is_blocked_between(player_id, recruiter_id)
  );
-- リクルーターからは連絡条件を満たすときだけ
create policy "recruiter starts conversation when allowed" on public.conversations for insert to authenticated
  with check (
    recruiter_id = auth.uid() and created_by = auth.uid()
    and public.can_recruiter_contact(auth.uid(), player_id)
  );

-- ---------- messages（編集・削除は誰にも許可しない。保護者は閲覧のみ） ----------
grant select, insert on public.messages to authenticated;
create policy "parties and guardians read messages" on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.player_id = auth.uid() or c.recruiter_id = auth.uid()
             or public.is_guardian_of(c.player_id) or public.is_admin())
    )
  );
create policy "send message when allowed" on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (
          -- 選手 → リクルーター：いつでも（承認済み・ブロックなし）
          (c.player_id = auth.uid()
            and public.is_approved_player(auth.uid())
            and not public.is_blocked_between(c.player_id, c.recruiter_id))
          or
          -- リクルーター → 選手：認証済み・解禁日以降・ブロックなし（返信も同じ）
          (c.recruiter_id = auth.uid() and public.can_recruiter_contact(auth.uid(), c.player_id))
        )
    )
  );

-- ---------- blocks ----------
grant select, insert, delete on public.blocks to authenticated;
create policy "own blocks select" on public.blocks for select to authenticated using (blocker_id = auth.uid());
create policy "own blocks insert" on public.blocks for insert to authenticated with check (blocker_id = auth.uid());
create policy "own blocks delete" on public.blocks for delete to authenticated using (blocker_id = auth.uid());

-- ---------- reports ----------
grant select, insert on public.reports to authenticated;
grant update (status, handled_at) on public.reports to authenticated;
create policy "own reports select" on public.reports for select to authenticated using (reporter_id = auth.uid() or public.is_admin());
create policy "own reports insert" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "admin handles reports" on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage：身分証（非公開バケット） ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('identity-documents', 'identity-documents', false, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy "upload own identity document" on storage.objects for insert to authenticated
  with check (bucket_id = 'identity-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own identity document" on storage.objects for select to authenticated
  using (bucket_id = 'identity-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "admin reads identity documents" on storage.objects for select to authenticated
  using (bucket_id = 'identity-documents' and public.is_admin());
