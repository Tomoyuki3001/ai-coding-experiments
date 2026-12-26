# messages/ja.json と messages/en.json の元データ。キーをそろえるため1か所で管理する
# 実行：python scripts/messages_src.py
import json, io

M = {}
def s(path, ja, en):
    M[path] = (ja, en)

# meta / nav
s("meta.title", "日米テニスリクルーティングSNS", "Japan–US Tennis Recruiting Network")
s("meta.description", "日本の学生テニス選手と米国大学のリクルーターをつなぐSNS（ポートフォリオ）", "A portfolio SNS connecting Japanese junior tennis players with U.S. college recruiters")
s("nav.brand", "Court Bridge", "Court Bridge")
for k, ja, en in [("home","ホーム","Home"),("universities","大学","Universities"),("events","イベント","Events"),("messages","メッセージ","Messages"),("profile","プロフィール","Profile"),("verification","本人確認","Verification"),("search","選手検索","Search players"),("watchlist","ウォッチリスト","Watchlist"),("guardian","見守り","Guardian"),("adminVerifications","審査","Reviews"),("adminSettings","ルール設定","Rules"),("mailbox","モック受信箱","Mock mailbox"),("logout","ログアウト","Log out"),("login","ログイン","Log in"),("signup","新規登録","Sign up")]:
    s(f"nav.{k}", ja, en)
for k, ja, en in [("player","選手","Player"),("guardian","保護者","Guardian"),("recruiter","リクルーター","Recruiter"),("admin","管理者","Admin")]:
    s(f"nav.role.{k}", ja, en)

# status
for k, ja, en in [("draft","書類未提出","Not submitted"),("pending_guardian","保護者の対応待ち","Waiting for guardian"),("under_review","審査中","Under review"),("approved","承認済み","Approved"),("rejected","差し戻し","Rejected")]:
    s(f"status.{k}", ja, en)

# errors
for k, ja, en in [
    ("invalid_credentials","メールアドレスまたはパスワードが違います。","Incorrect email or password."),
    ("invalid_input","入力内容を確認してください。","Please check your input."),
    ("invalid_birth_date","生年月日を確認してください。","Please check your date of birth."),
    ("email_taken","このメールアドレスはすでに登録されています。","This email is already registered."),
    ("domain_mismatch","選んだ大学の公式メールアドレス（ドメイン）で登録してください。","Please use an official email address of the selected university."),
    ("invitation_invalid","この招待リンクは無効か、すでに使われています。","This invitation link is invalid or already used."),
    ("invitation_email_mismatch","招待されたメールアドレスで登録してください。","Please sign up with the invited email address."),
    ("weak_password","パスワードは8文字以上にしてください。","Password must be at least 8 characters."),
    ("upload_failed","アップロードできませんでした（PNG・JPEG・WebP・PDF、5MBまで）。","Upload failed (PNG, JPEG, WebP or PDF up to 5 MB)."),
    ("not_allowed","この操作は許可されていません。","This action is not allowed."),
    ("unknown","エラーが発生しました。もう一度お試しください。","Something went wrong. Please try again."),
]:
    s(f"errors.{k}", ja, en)

# top
s("top.headline", "日本のテニス選手と、米国の大学をつなぐ。", "Connecting Japanese tennis players with U.S. colleges.")
s("top.lead", "リクルーターは来日前に選手を見つけ、選手は自分から将来をアピールできる。未成年の保護と NCAA の連絡ルールを、仕組みで守ります。", "Recruiters discover players before visiting Japan, and players can showcase their own future. Minor protection and NCAA contact rules are enforced by design.")
s("top.goHome", "ホームへ", "Go to home")
s("top.asPlayer", "選手として登録", "Join as a player")
s("top.asRecruiter", "リクルーターとして登録", "Join as a recruiter")
s("top.features.recruiters.title", "条件で選手を探す", "Search by criteria")
s("top.features.recruiters.body", "卒業予定年・UTR・利き手・プレースタイル・英語力で絞り込み、ウォッチリストに保存できます。", "Filter by graduation year, UTR, handedness, play style and English scores, and save players to your watchlist.")
s("top.features.players.title", "自分からアピール", "Showcase yourself")
s("top.features.players.body", "戦績・動画・学業・英語スコアをまとめ、ショーケースイベントへの参加予定も表示できます。", "Share results, videos, academics and English scores, and show which showcase events you will attend.")
s("top.features.safety.title", "未成年を守る仕組み", "Built-in minor protection")
s("top.features.safety.body", "保護者の承認、認証済みリクルーターのみの連絡、学年ごとの連絡解禁日をデータベースで制御します。", "Guardian approval, verified-recruiter-only contact and grade-based contact dates are enforced in the database.")
s("top.demoTitle", "デモアカウントで試す", "Try the demo accounts")
s("top.demoBody", "選手・保護者・リクルーター・管理者のデモアカウントを用意しています。", "Demo accounts are available for players, guardians, recruiters and the admin.")
s("top.demoLogin", "デモでログイン", "Log in with a demo account")
s("top.mailbox", "モック受信箱を見る", "Open the mock mailbox")

# login
s("login.title", "ログイン", "Log in")
s("login.email", "メールアドレス", "Email")
s("login.password", "パスワード", "Password")
s("login.submit", "ログイン", "Log in")
s("login.noAccount", "アカウントがない場合は", "No account yet?")
s("login.signup", "新規登録", "Sign up")
s("login.demoTitle", "デモアカウント", "Demo accounts")
s("login.demoPassword", "パスワードはすべて password123 です（ローカル専用のテスト値）。", "All passwords are password123 (local test values only).")
for k, ja, en in [
    ("player04","選手・成人・連絡解禁済み","Player, adult, contact open"),
    ("player16","選手・未成年・解禁前（保護者あり）","Player, minor, before contact date (has guardian)"),
    ("player30","選手・書類未提出","Player, documents not submitted"),
    ("miller","認証済みリクルーター","Verified recruiter"),
    ("kim","未認証リクルーター（審査中）","Unverified recruiter (under review)"),
    ("guardian16","player16 の保護者","Guardian of player16"),
    ("admin","管理者（審査担当）","Admin (reviewer)"),
]:
    s(f"login.demo.{k}", ja, en)

# signup
s("signup.chooseTitle", "新規登録", "Sign up")
s("signup.chooseSub", "あなたの立場を選んでください。", "Choose your role.")
s("signup.player", "選手", "Player")
s("signup.playerBody", "日本の中学3年生〜大学生のテニス選手。プロフィールを作り、海外の大学に見つけてもらう。", "Japanese tennis players from 9th grade to university. Build a profile and get discovered by U.S. colleges.")
s("signup.recruiter", "リクルーター・コーチ", "Recruiter / Coach")
s("signup.recruiterBody", "海外大学のテニス部の方。大学の公式メールアドレスで登録します。", "College tennis coaches. Sign up with your official university email.")
s("signup.guardianNote", "保護者の方は、選手から届く招待メールのリンクから登録してください。", "Guardians sign up from the invitation link sent by the player.")
s("signup.playerTitle", "選手として登録", "Sign up as a player")
s("signup.playerSub", "登録後、本人確認（身分証の提出）に進みます。", "After signing up, you will verify your identity.")
s("signup.nameJa", "氏名（日本語）", "Name (Japanese)")
s("signup.nameEn", "氏名（ローマ字）", "Name (English)")
s("signup.birthDate", "生年月日", "Date of birth")
s("signup.birthDateHelp", "18歳未満の場合は保護者の登録が必要です。生年月日は公開されません。", "If you are under 18, a guardian must register. Your date of birth is never shown publicly.")
s("signup.schoolLevel", "学校", "School")
s("signup.level.junior_high", "中学校", "Junior high school")
s("signup.level.high_school", "高校", "High school")
s("signup.level.university", "大学", "University")
s("signup.grade", "学年", "Grade")
s("signup.gradeN", "{n}年生", "Year {n}")
s("signup.hsGradYear", "高校の卒業年（大学生のみ）", "High school graduation year (university students only)")
s("signup.hsGradYearHelp", "中学生・高校生は学年から自動で計算します。卒業予定年は連絡解禁日の計算に使い、登録後は変更できません。", "For junior high and high school students it is calculated from your grade. It determines the contact date and cannot be changed later.")
s("signup.email", "メールアドレス", "Email")
s("signup.password", "パスワード（8文字以上）", "Password (8+ characters)")
s("signup.playerFlowNote", "登録 → 身分証の提出 →（18歳未満は保護者の登録）→ 審査 → 承認後にリクルーターの検索に表示されます。", "Sign up → submit ID → (guardian registration if under 18) → review → after approval you appear in recruiter searches.")
s("signup.submit", "登録する", "Create account")
s("signup.recruiterTitle", "リクルーターとして登録", "Sign up as a recruiter")
s("signup.recruiterSub", "大学の公式メールアドレスで登録してください。", "Use your official university email address.")
s("signup.university", "所属大学", "University")
s("signup.officialEmail", "大学の公式メールアドレス", "Official university email")
s("signup.officialEmailHelp", "所属大学のドメインと一致しない場合は登録できません。", "Sign-up fails if the domain does not match the selected university.")
s("signup.displayName", "表示名", "Display name")
s("signup.jobTitle", "役職", "Title")
s("signup.recruiterFlowNote", "所属の認証が「承認済み」になるまでは、検索とウォッチリストのみ使えます。メッセージは承認後に送れます。", "Until your affiliation is approved you can search and use the watchlist. Messaging becomes available after approval.")

# guardian invite
s("guardianInvite.title", "保護者として登録", "Register as a guardian")
s("guardianInvite.sub", "{name} さんから保護者登録の依頼が届いています。", "{name} has invited you to register as their guardian.")
s("guardianInvite.alreadyAccepted", "この招待はすでに使われています。ログインしてください。", "This invitation has already been used. Please log in.")
s("guardianInvite.invalid", "招待リンクが無効です。選手に再送を依頼してください。", "This invitation link is invalid. Ask the player to resend it.")
s("guardianInvite.explain", "登録後に保護者の身分証を提出すると、審査に進みます。保護者は、お子さまとリクルーターのメッセージを閲覧できます（送信はできません）。", "After signing up, submit your ID to proceed to review. Guardians can read messages between the player and recruiters (but cannot send).")
s("guardianInvite.email", "メールアドレス（招待先）", "Email (invited address)")
s("guardianInvite.displayName", "お名前", "Your name")
s("guardianInvite.password", "パスワード（8文字以上）", "Password (8+ characters)")
s("guardianInvite.submit", "保護者として登録する", "Register as guardian")

# onboarding
s("onboarding.uploadHelp", "PNG・JPEG・WebP・PDF（5MBまで）。モックなので、ダミーの画像で構いません。", "PNG, JPEG, WebP or PDF (up to 5 MB). This is a mock, so any dummy image is fine.")
s("onboarding.upload", "提出する", "Submit")
s("onboarding.title", "本人確認・承認の状況", "Verification status")
s("onboarding.recruiterSub", "所属大学の認証状況です。", "Status of your university affiliation.")
s("onboarding.affiliation", "所属", "Affiliation")
s("onboarding.recruiterVerified", "認証済みです。連絡解禁日を過ぎた選手にメッセージを送れます。", "You are verified. You can message players whose contact date has opened.")
s("onboarding.recruiterPending", "審査中です。承認されるまでメッセージは送れません。検索とウォッチリストは使えます。", "Under review. You cannot send messages until approved. Search and watchlist are available.")
s("onboarding.contactRuleTitle", "連絡解禁日のルール", "Contact date rule")
s("onboarding.contactRuleBody", "NCAA D1 テニスの要約にならい、選手の卒業予定年の2年前の6月15日（日本の高2の途中）から連絡できます。解禁前は、選手から連絡があっても返信できません。", "Following the NCAA D1 tennis summary, you can contact a player from June 15 two years before their graduation year (mid-11th grade in Japan). Before that date you cannot reply, even if the player wrote first.")
s("onboarding.playerSub", "承認されると、リクルーターの検索にプロフィールが表示されます。", "Once approved, your profile appears in recruiter searches.")
s("onboarding.done.invited", "保護者に招待メールを送りました（モック受信箱に届きます）。", "Invitation sent to your guardian (delivered to the mock mailbox).")
s("onboarding.done.uploaded", "身分証を提出しました。", "ID submitted.")
s("onboarding.progress", "進み具合", "Progress")
s("onboarding.stepAccount", "アカウント作成", "Account")
s("onboarding.stepId", "身分証の提出", "Submit ID")
s("onboarding.stepGuardian", "保護者の登録", "Guardian")
s("onboarding.stepReview", "審査", "Review")
s("onboarding.stepApproved", "承認・公開", "Approved")
s("onboarding.notNeeded", "不要", "not needed")
s("onboarding.explain.draft", "身分証を提出してください。", "Please submit your ID.")
s("onboarding.explain.pending_guardian", "18歳未満のため、保護者の登録と保護者の身分証の提出を待っています。", "Because you are under 18, we are waiting for your guardian to register and submit their ID.")
s("onboarding.explain.under_review", "審査中です。承認までしばらくお待ちください。", "Under review. Please wait for approval.")
s("onboarding.explain.approved", "承認済みです。リクルーターの検索に表示されています。", "Approved. You now appear in recruiter searches.")
s("onboarding.explain.rejected", "書類を確認できませんでした。もう一度提出してください。", "We could not verify your document. Please submit it again.")
s("onboarding.contactOpenAlready", "リクルーターからの連絡はすでに解禁されています（{date}〜）。", "Recruiters can already contact you (since {date}).")
s("onboarding.contactOpenFuture", "リクルーターからの連絡・返信は {date} 以降になります。それまでも、あなたからリクルーターに連絡することはできます。", "Recruiters can contact or reply to you from {date}. Until then, you can still write to recruiters yourself.")
s("onboarding.idTitle", "身分証の提出", "Submit your ID")
s("onboarding.idBody", "学生証やマイナンバーカード（番号部分は隠す）などの画像を提出してください。", "Upload an image of your student ID or similar document.")
s("onboarding.guardianTitle", "保護者の登録", "Guardian registration")
s("onboarding.guardianBody", "18歳未満のため、保護者の登録が必要です。保護者のメールアドレスに招待を送ります。", "Because you are under 18, a guardian must register. We will send an invitation to their email.")
s("onboarding.guardianLinked", "紐づけ済み", "Linked")
s("onboarding.invitationSent", "招待送信済み", "Invitation sent")
s("onboarding.guardianEmail", "保護者のメールアドレス", "Guardian's email")
s("onboarding.sendInvite", "招待を送る", "Send invitation")
s("onboarding.resendInvite", "招待を送り直す", "Resend invitation")
s("onboarding.mockMailNote", "メール送信はモックです。招待メールはモック受信箱（/dev/mailbox）に届きます。", "Email is mocked. The invitation appears in the mock mailbox (/dev/mailbox).")
s("onboarding.guardianVisibility", "保護者は、あなたとリクルーターのメッセージを閲覧できます。18歳になったら紐づけを外せるようにする予定です（設計のみ）。", "Your guardian can read messages between you and recruiters. Unlinking at age 18 is planned (design only).")

# guardian
s("guardian.title", "見守り", "Guardian dashboard")
s("guardian.sub", "お子さまの審査状況と、リクルーターとのやり取りを確認できます。", "Check your child's review status and conversations with recruiters.")
s("guardian.uploaded", "身分証を提出しました。", "ID submitted.")
s("guardian.yourId", "保護者の身分証", "Your ID")
s("guardian.idBody", "保護者ご本人の身分証を提出してください。提出後、お子さまの登録が審査に進みます。", "Please submit your own ID. Your child's registration then moves to review.")
s("guardian.contactOpen", "リクルーターからの連絡解禁日：{date}", "Recruiter contact opens: {date}")
s("guardian.conversations", "リクルーターとのやり取り", "Conversations with recruiters")
s("guardian.noConversations", "まだやり取りはありません。", "No conversations yet.")
s("guardian.view", "閲覧する", "View")
s("guardian.digestTitle", "保護者向けメールダイジェスト", "Guardian email digest")
s("guardian.designOnly", "設計のみ", "Design only")
s("guardian.digestBody", "毎週（または毎日）のまとめメールと、新しいリクルーターから初めて連絡が来たときの即時通知を予定しています。", "A weekly (or daily) summary and an instant alert when a new recruiter makes first contact are planned.")
s("guardian.back", "見守りに戻る", "Back to dashboard")
s("guardian.conversationTitle", "やり取りの閲覧", "Conversation (read-only)")
s("guardian.readOnly", "保護者は閲覧のみです。メッセージは送れません。", "Guardians can read but cannot send messages.")

# admin
s("admin.verificationsTitle", "審査キュー", "Review queue")
s("admin.verificationsSub", "本人確認はモックです。書類を確認したつもりで承認・差し戻しをしてください。", "Identity checks are mocked. Approve or reject as if you had checked the documents.")
s("admin.saved", "保存しました。", "Saved.")
s("admin.playersUnderReview", "審査中の選手", "Players under review")
s("admin.none", "ありません。", "None.")
s("admin.minor", "未成年", "Minor")
s("admin.birthDate", "生年月日", "Date of birth")
s("admin.gradYear", "卒業予定年", "Graduation year")
s("admin.playerDoc", "本人の書類", "Player ID")
s("admin.guardianDoc", "保護者の書類", "Guardian ID")
s("admin.approve", "承認", "Approve")
s("admin.reject", "差し戻し", "Reject")
s("admin.recruitersUnderReview", "審査中のリクルーター", "Recruiters under review")
s("admin.domainOk", "ドメイン一致", "Domain matches")
s("admin.domainNg", "ドメイン不一致", "Domain mismatch")
s("admin.waiting", "書類・保護者待ちの選手", "Players waiting for documents or guardian")
s("admin.waitingNote", "この一覧は審査対象ではありません（{now} 時点）。", "Not yet reviewable (as of {now}).")
s("admin.noDoc", "未提出", "Not submitted")
s("admin.openDoc", "書類を開く", "Open document")
s("admin.seedDoc", "（seed のダミー書類：ファイルなし）", "(seed dummy document: no file)")
s("admin.settingsTitle", "ルール設定", "Rule settings")
s("admin.settingsSub", "規定の変更に合わせて、コードを変えずに値だけ変えられます。", "Adjust values to follow rule changes without code changes.")
s("admin.ruleTitle", "連絡解禁日のルール", "Contact date rule")
s("admin.ruleBody", "解禁日 ＝ （卒業予定年 − N）年 の M月D日。RLS がこの値を参照して送信を許可・拒否します。", "Contact date = month M, day D of the year (graduation year − N). RLS reads this value to allow or deny messages.")
s("admin.yearsBefore", "卒業の何年前（N）", "Years before graduation (N)")
s("admin.month", "月（M）", "Month (M)")
s("admin.day", "日（D）", "Day (D)")
s("admin.save", "保存", "Save")
s("admin.ruleExample", "例：卒業予定年 {year} の選手 → 解禁日 {date}", "Example: graduation year {year} → contact opens {date}")
s("admin.adultAge", "成人年齢", "Age of majority")
s("admin.adultAgeBody", "{age}歳未満は未成年として扱い、保護者の登録が必要です。", "Players under {age} are treated as minors and need a guardian.")

# mailbox
s("mailbox.title", "モック受信箱", "Mock mailbox")
s("mailbox.sub", "アプリから送信したメールは、実際には送られずここに届きます。", "Emails sent by the app are not delivered; they appear here.")
s("mailbox.devOnly", "開発環境専用の画面です（app_settings の dev_mailbox_enabled が true のときだけ表示）。", "Development only (shown only when dev_mailbox_enabled is true in app_settings).")
s("mailbox.empty", "メールはありません。", "No emails.")

# messages
s("messages.empty", "メッセージはまだありません。", "No messages yet.")
s("messages.showOriginal", "原文を表示", "Show original")
s("messages.title", "メッセージ", "Messages")
s("messages.sub", "日英の自動翻訳（モック）つき。", "With automatic JA/EN translation (mock).")
s("messages.guardianVisible", "リクルーターとのメッセージは保護者も閲覧できます。", "Your guardian can read your messages with recruiters.")
s("messages.contactRecruiter", "リクルーターに連絡する", "Contact a recruiter")
s("messages.start", "メッセージを始める", "Start")
s("messages.playerCanAlways", "選手からはいつでも連絡できます。ただしリクルーターの返信は、あなたの連絡解禁日以降になります。", "You can write any time. Recruiters can reply only after your contact date.")
s("messages.noConversations", "会話はまだありません。", "No conversations yet.")
s("messages.back", "メッセージ一覧", "All messages")
s("messages.playerBeforeOpen", "リクルーターからの返信は {date} 以降になります。", "Recruiters can reply from {date}.")
s("messages.placeholder", "メッセージを入力（日本語・英語どちらでも）", "Write a message (Japanese or English)")
s("messages.cannotSend", "現在このやり取りには送信できません", "You cannot send in this conversation now")
s("messages.translationNote", "送信時に相手の言語へ翻訳します（モック）。", "Translated to the other language on send (mock).")
s("messages.send", "送信", "Send")

# contact
s("contact.title", "連絡", "Contact")
s("contact.open", "連絡可", "Can contact")
s("contact.from", "{date}から連絡可", "Contact from {date}")
s("contact.needVerification", "認証後に連絡可", "After verification")
s("contact.openThread", "メッセージを開く", "Open conversation")
s("contact.sendMessage", "メッセージを送る", "Send a message")
s("contact.beforeOpenDate", "この選手への連絡は {date} から可能です。それまではウォッチリストへの保存のみできます。", "You can contact this player from {date}. Until then you can only save them to your watchlist.")
s("contact.notVerifiedLong", "所属大学の認証が承認されるまで、選手にメッセージを送れません。", "You cannot message players until your university affiliation is approved.")
s("contact.minorNote", "この選手は未成年です。メッセージは保護者も閲覧できます。", "This player is a minor. Their guardian can read your messages.")
for k, ja, en in [("not_recruiter","リクルーターのみ連絡できます","Recruiters only"),("player_not_approved","審査中の選手","Player not approved"),("blocked","ブロック中","Blocked"),("committed","他校と契約済み","Committed elsewhere"),("before_open_date","解禁前","Before contact date"),("recruiter_not_verified","未認証","Not verified")]:
    s(f"contact.reason.{k}", ja, en)

# search
s("search.title", "選手検索", "Search players")
s("search.sub", "承認済みの選手だけが表示されます。公開範囲の設定により、学校名などが表示されない場合があります。", "Only approved players are shown. Some fields may be hidden by the player's privacy settings.")
s("search.notVerified", "所属大学の認証が審査中です。検索とウォッチリストは使えますが、メッセージは承認後に送れます。", "Your affiliation is under review. You can search and save players, but messaging is available after approval.")
s("search.gradYear", "卒業予定年", "Grad year")
s("search.any", "指定なし", "Any")
s("search.toeflMin", "TOEFL iBT 以上", "TOEFL iBT min")
s("search.event", "イベント参加", "Attending event")
s("search.sort", "並び順", "Sort")
s("search.sortUtr", "UTR が高い順", "UTR (high to low)")
s("search.sortGrad", "卒業予定年が早い順", "Graduation year")
s("search.contactableOnly", "今すぐ連絡できる選手のみ", "Contactable now only")
s("search.submit", "検索", "Search")
s("search.count", "{n}人", "{n} players")
s("search.watched", "保存済み", "Saved")

# player
s("player.handedness", "利き手", "Plays")
s("player.hand.right", "右利き", "Right-handed")
s("player.hand.left", "左利き", "Left-handed")
s("player.playStyle", "プレースタイル", "Play style")
for k, ja, en in [("aggressive_baseliner","攻撃的ベースライナー","Aggressive baseliner"),("counter_puncher","カウンターパンチャー","Counter puncher"),("all_court","オールラウンダー","All-court"),("serve_and_volley","サーブ＆ボレー","Serve and volley")]:
    s(f"player.style.{k}", ja, en)
s("player.schoolLevel", "学校", "School level")
s("player.level.junior_high", "中学", "Junior high")
s("player.level.high_school", "高校", "High school")
s("player.level.university", "大学", "University")
s("player.hidden", "非公開", "Hidden")
s("player.minor", "未成年", "Minor")
s("player.adult", "成人", "Adult")
s("player.gradeN", "{n}年", "year {n}")
s("player.gradYearValue", "{year}年 卒業予定（高校）", "HS class of {year}")
s("player.schoolHidden", "学校名非公開", "School hidden")
s("player.born", "{year}年生まれ", "born {year}")
s("player.verified", "本人確認済み", "Verified")
s("player.stats", "テニス・学業", "Tennis & academics")
s("player.jta", "JTAランキング", "JTA ranking")
s("player.eiken", "英検", "Eiken")
s("player.results", "戦績", "Results")
s("player.videos", "プレー動画", "Videos")
s("player.notePlaceholder", "メモ（任意）", "Note (optional)")
s("player.watch", "ウォッチリストに保存", "Save to watchlist")
s("player.unwatch", "ウォッチリストから外す", "Remove from watchlist")
s("player.events", "参加予定のイベント", "Upcoming events")

# home
s("home.title", "ホーム", "Home")
s("home.sub", "新しい投稿", "Latest posts")

# ---------- 確認ポイント(2) 以降に追加 ----------
s("nav.settings", "設定", "Settings")
s("nav.adminReports", "通報", "Reports")
s("messages.reported", "通報を受け付けました。", "Report submitted.")
s("guardian.reported", "通報を受け付けました。", "Report submitted.")

# home（タイムライン）
s("home.sub", "フォロー中の人の近況と、新しい投稿", "Updates from people you follow")
s("home.reported", "通報を受け付けました。", "Report submitted.")
s("home.placeholder", "近況を投稿（大会結果、練習の様子など）", "Share an update (results, practice, ...)")
s("home.videoPlaceholder", "動画の URL（任意・https）", "Video URL (optional, https)")
s("home.post", "投稿", "Post")
s("home.cannotPost", "承認されると投稿できるようになります。", "You can post once your account is approved.")
s("home.tab.following", "フォロー中", "Following")
s("home.tab.all", "すべて", "All")
s("home.empty", "投稿がありません。「すべて」タブや選手・大学をフォローしてみてください。", "No posts yet. Try the All tab or follow players and coaches.")
s("home.newPlayers", "新しく承認された選手", "Newly approved players")
s("home.toSearch", "選手検索へ", "Go to search")
s("home.discover", "見つける", "Discover")
s("home.findUniversities", "大学を探す", "Browse universities")
s("home.findEvents", "ショーケースイベント", "Showcase events")
s("home.editProfile", "プロフィールを充実させる", "Complete your profile")

# social
s("social.follow", "フォロー", "Follow")
s("social.following", "フォロー中", "Following")
s("social.followers", "フォロワー {n}人", "{n} followers")
s("social.posts", "投稿", "Posts")
s("social.delete", "削除", "Delete")
s("social.reportMenu", "通報・ブロック", "Report / Block")
s("social.reportReason", "通報の理由", "Reason for the report")
s("social.report", "通報する", "Report")
s("social.block", "この人をブロックする", "Block this person")
s("social.blockNote", "ブロックすると、お互いのプロフィール・投稿が見えなくなり、メッセージも送れなくなります。", "Blocking hides each other's profiles and posts and stops messages.")
s("social.reported", "通報を受け付けました。", "Report submitted.")
s("social.editProfile", "プロフィールを編集", "Edit profile")

# myProfile
s("myProfile.title", "プロフィール編集", "Edit profile")
s("myProfile.sub", "リクルーターが検索で見る情報です。", "This is what recruiters see in search.")
s("myProfile.saved", "保存しました。", "Saved.")
s("myProfile.preview", "公開プロフィールを見る（リクルーターからの見え方）", "View public profile (as recruiters see it)")
s("myProfile.notPublic", "承認されるまで、プロフィールは公開されません。", "Your profile is not public until approved.")
s("myProfile.basic", "基本情報", "Basic information")
s("myProfile.nameJa", "氏名（日本語）", "Name (Japanese)")
s("myProfile.nameEn", "氏名（ローマ字）", "Name (English)")
s("myProfile.schoolName", "学校名", "School")
s("myProfile.region", "地域（都道府県）", "Region (prefecture)")
s("myProfile.lockedFields", "卒業予定年（{year}）と生年月日（{birth}）は、連絡解禁日と未成年の判定に使うため変更できません。", "Graduation year ({year}) and date of birth ({birth}) cannot be changed because they determine the contact date and minor status.")
s("myProfile.gpa", "GPA（4段階）", "GPA (4.0 scale)")
s("myProfile.bioVideos", "自己紹介・動画", "Bio & videos")
s("myProfile.bioJa", "自己紹介（日本語）", "Bio (Japanese)")
s("myProfile.bioEn", "自己紹介（英語）", "Bio (English)")
s("myProfile.videosHelp", "1行に1つ、https の URL を5つまで（YouTube など）。", "One https URL per line, up to 5 (e.g. YouTube).")
s("myProfile.visibility", "公開範囲", "Privacy")
s("myProfile.visibilityBody", "チェックした項目だけがリクルーターや他のユーザーに表示されます。", "Only checked items are shown to recruiters and other users.")
s("myProfile.vis.show_school", "学校名を公開する", "Show school name")
s("myProfile.vis.show_region", "地域を公開する", "Show region")
s("myProfile.vis.show_academics", "学業成績（GPA）を公開する", "Show academics (GPA)")
s("myProfile.vis.show_birth_year", "生まれた年を公開する", "Show birth year")
s("myProfile.alwaysHidden", "生年月日・メールアドレスは常に非公開です。", "Date of birth and email are never shown.")
s("myProfile.save", "保存する", "Save")
s("myProfile.delete", "削除", "Delete")
s("myProfile.tournament", "大会名", "Tournament")
s("myProfile.heldOn", "日付", "Date")
s("myProfile.category", "種目", "Category")
s("myProfile.result", "結果", "Result")
s("myProfile.addResult", "戦績を追加", "Add result")

# universities
s("universities.title", "大学", "Universities")
s("universities.sub", "興味のある大学をフォローできます。", "Follow universities you are interested in.")
s("universities.division", "区分", "Division")
s("universities.all", "すべて", "All")
s("universities.filter", "絞り込む", "Filter")
s("universities.followingBadge", "フォロー中", "Following")
s("universities.followers", "フォローしている選手 {n}人", "{n} players following")
s("universities.follow", "この大学をフォロー", "Follow this university")
s("universities.edit", "大学ページを編集", "Edit university page")
s("universities.saved", "保存しました。", "Saved.")
s("universities.rosterNeeds", "求めている選手像：", "Looking for:")
s("universities.coaches", "コーチ・リクルーター", "Coaches & recruiters")
s("universities.message", "メッセージ", "Message")
s("universities.messageNote", "選手からはいつでも連絡できます。コーチの返信は、あなたの連絡解禁日以降になります。", "You can write any time. Coaches can reply only after your contact date.")
s("universities.editNotAllowed", "この大学ページを編集できるのは、所属が認証済みのリクルーターだけです。", "Only verified recruiters of this university can edit this page.")
s("universities.descriptionEn", "紹介文（英語）", "Description (English)")
s("universities.descriptionJa", "紹介文（日本語）", "Description (Japanese)")
s("universities.website", "Web サイト", "Website")
s("universities.save", "保存する", "Save")

# events
s("events.title", "ショーケースイベント", "Showcase events")
s("events.sub", "どの主催者のイベントも同じ形で掲載しています。参加予定の選手を来日前に確認できます。", "Events from any organizer are listed the same way. See participating players before you travel.")
s("events.participants", "参加予定 {n}人", "{n} players attending")
s("events.create", "イベントを登録", "Add an event")
s("events.createNote", "認証済みのリクルーターと管理者が登録できます。申し込み受付・運営管理の機能はありません。", "Verified recruiters and admins can add events. Registration and operations are out of scope.")
s("events.eventTitle", "イベント名", "Event name")
s("events.organizer", "主催者", "Organizer")
s("events.startsAt", "開始", "Starts")
s("events.endsAt", "終了", "Ends")
s("events.venue", "会場", "Venue")
s("events.city", "都道府県・都市", "City")
s("events.descriptionJa", "説明（日本語）", "Description (Japanese)")
s("events.descriptionEn", "説明（英語）", "Description (English)")
s("events.jstNote", "日時は日本時間で入力してください。", "Enter times in Japan Standard Time.")
s("events.createSubmit", "登録する", "Add event")
s("events.back", "イベント一覧", "All events")
s("events.join", "参加予定にする", "I'm attending")
s("events.leave", "参加予定を取り消す", "Cancel attendance")
s("events.joinNote", "参加予定はあなたのプロフィールにも表示されます。申し込みは主催者に直接行ってください。", "Attendance is shown on your profile. Register with the organizer directly.")
s("events.joinNeedsApproval", "承認されると参加予定を表示できます。", "You can mark attendance once approved.")
s("events.participantList", "参加予定の選手（{n}人）", "Attending players ({n})")
s("events.recruiterNote", "来日前に参加選手を確認し、「気になる」に保存できます。保存した選手はウォッチリスト画面にも表示されます。", "Review attending players before your trip and mark them as interested. They also appear on your watchlist page.")
s("events.interested", "気になる", "Interested")
s("events.markInterested", "気になる", "Interested")

# watchlist
s("watchlist.title", "ウォッチリスト", "Watchlist")
s("watchlist.sub", "保存した選手は、相手には通知されません。", "Players are not notified when you save them.")
s("watchlist.saved", "メモを保存しました。", "Note saved.")
s("watchlist.empty", "まだ保存した選手はいません。選手検索から保存できます。", "No saved players yet. Save players from search.")
s("watchlist.note", "メモ", "Note")
s("watchlist.saveNote", "メモを保存", "Save note")
s("watchlist.remove", "外す", "Remove")
s("watchlist.fromEvents", "イベントで「気になる」に保存した選手", "Players marked interested at events")
s("watchlist.emptyEvents", "まだありません。", "None yet.")

# settings
s("settings.title", "設定", "Settings")
s("settings.saved", "保存しました。", "Saved.")
s("settings.blockedDone", "ブロックしました。お互いのプロフィール・投稿が見えなくなり、メッセージも送れなくなります。", "Blocked. You can no longer see each other's profiles or posts, or exchange messages.")
s("settings.language", "表示言語", "Display language")
s("settings.languageBody", "画面右上でいつでも切り替えられます。ここで選んだ言語は、保護者向けメールダイジェスト（設計のみ）でも使います。", "You can switch any time at the top right. This language is also used for the guardian digest (design only).")
s("settings.save", "保存", "Save")
s("settings.guardian", "保護者", "Guardian")
s("settings.noGuardian", "紐づいている保護者はいません。", "No guardian linked.")
s("settings.linked", "紐づけ済み", "Linked")
s("settings.guardianNotice", "保護者は、あなたとリクルーターのメッセージを閲覧できます。また、保護者には定期的にやり取りのまとめ（大学名・件数・要約。本文の全文ではありません）が届く予定です。", "Your guardian can read your messages with recruiters, and will receive periodic summaries (university, count and summary — not the full text).")
s("settings.designOnly", "設計のみ", "Design only")
s("settings.unlinkAt18", "18歳になったら、保護者の紐づけを外せるようにする予定です。", "Unlinking your guardian at 18 is planned.")
s("settings.blocks", "ブロック中のユーザー", "Blocked users")
s("settings.blocksBody", "ブロックを解除すると、また表示されるようになります。", "Unblock to see each other again.")
s("settings.noBlocks", "ブロック中のユーザーはいません。", "You have not blocked anyone.")
s("settings.unblock", "解除", "Unblock")

# admin reports
s("admin.reportsTitle", "通報一覧", "Reports")
s("admin.reportsSub", "ユーザーからの通報です。対応済み・却下にできます。", "Reports from users. Mark them resolved or dismissed.")
for k, ja, en in [("open","未対応","Open"),("resolved","対応済み","Resolved"),("dismissed","却下","Dismissed")]:
    s(f"admin.reportStatus.{k}", ja, en)
for k, ja, en in [("profile","プロフィール","Profile"),("post","投稿","Post"),("message","メッセージ","Message")]:
    s(f"admin.reportTarget.{k}", ja, en)
s("admin.reportAction.resolved", "対応済みにする", "Mark resolved")
s("admin.reportAction.dismissed", "却下", "Dismiss")

# 契約済み選手への連絡制限（2026-12-10）
s("nav.adminCommitments", "契約", "Commitments")
s("player.committedTo", "契約済み（{university}）", "Committed ({university})")
s("contact.committedLong", "この選手は他の大学と契約済みのため、新しいメッセージは送れません。これまでのやり取りは閲覧できます。", "This player has committed to another university, so you cannot send new messages. You can still read past messages.")
s("messages.playerCommittedOther", "あなたは他の大学と契約済みのため、この大学のリクルーターからは新しいメッセージが届きません。あなたからは送信できます。", "Because you have committed to another university, recruiters from this university can no longer send you new messages. You can still send messages.")
s("admin.commitmentsTitle", "契約の登録", "Commitments")
s("admin.commitmentsSub", "選手が大学と正式に契約（奨学金契約への署名など）したら登録します。契約の確認はモックです。", "Record a player's official commitment (e.g. a signed scholarship agreement). Verification is mocked.")
s("admin.commitmentNew", "新しく登録する", "Record a commitment")
s("admin.commitmentPlayer", "選手（承認済み・未契約）", "Player (approved, not committed)")
s("admin.commitmentUniversity", "契約した大学", "University")
s("admin.commitmentSignedOn", "署名日", "Signed on")
s("admin.commitmentRegister", "登録", "Record")
s("admin.commitmentNote", "登録すると、契約した大学以外のリクルーターは、この選手に会話の開始・送信・返信ができなくなります（DB の RLS で拒否）。選手からの送信と、契約した大学とのやり取りは続けられます。", "Once recorded, recruiters from other universities cannot start, send or reply to conversations with this player (denied by RLS). The player can still send messages, and the committed university can keep talking.")
s("admin.commitmentList", "契約済みの選手", "Committed players")
s("admin.commitmentClear", "取り消す", "Remove")

def build(idx):
    out = {}
    for path, vals in M.items():
        cur = out
        parts = path.split(".")
        for p in parts[:-1]:
            cur = cur.setdefault(p, {})
        cur[parts[-1]] = vals[idx]
    return out

for idx, name in [(0, "ja"), (1, "en")]:
    with io.open(f"messages/{name}.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(build(idx), f, ensure_ascii=False, indent=2)
        f.write("\n")
print("keys:", len(M))
