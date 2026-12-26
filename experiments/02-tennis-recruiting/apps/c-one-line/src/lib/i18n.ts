import { cookies } from "next/headers";

export type Locale = "ja" | "en";
export const LOCALE_COOKIE = "locale";

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === "en" ? "en" : "ja";
}

const ja = {
  appName: "Tennis Bridge",
  tagline: "日本の学生テニス選手と、アメリカの大学テニス部をつなぐ",
  heroLead:
    "選手はプロフィールと実績を公開し、大学コーチは条件で選手を探してメッセージを送れます。メッセージは自動翻訳つき。",
  nav: { feed: "フィード", players: "選手を探す", recruiters: "大学コーチ", messages: "メッセージ", watchlist: "気になる選手", mail: "メール（モック）", profile: "プロフィール", logout: "ログアウト", login: "ログイン", signup: "新規登録" },
  role: { player: "選手", recruiter: "大学リクルーター" },
  auth: {
    email: "メールアドレス", password: "パスワード（8文字以上）", name: "表示名", roleQuestion: "あなたは？",
    loginTitle: "ログイン", signupTitle: "新規登録", noAccount: "アカウントがない方は", haveAccount: "アカウントをお持ちの方は",
    invalid: "メールアドレスまたはパスワードが正しくありません", signupFailed: "登録できませんでした",
    minorNote: "18歳未満の方は、保護者の同意を得てから登録してください。",
  },
  common: { save: "保存", saved: "保存しました", send: "送信", delete: "削除", search: "検索", none: "まだありません", back: "戻る", invalidInput: "入力内容を確認してください", error: "エラーが発生しました" },
  player: {
    gender: "性別", male: "男子", female: "女子", gradYear: "卒業予定年", prefecture: "都道府県", school: "学校",
    handedness: "利き手", right: "右", left: "左", backhand: "バックハンド", one: "片手", two: "両手",
    height: "身長(cm)", utr: "UTR", jta: "国内ランキング・戦績", itf: "ITF ジュニアランキング", gpa: "GPA（評定平均）",
    english: "英語資格", major: "希望専攻", video: "プレー動画 URL", achievements: "主な実績",
    isPublic: "検索結果にプロフィールを公開する", allowUnverified: "未確認のリクルーターからの連絡も受け付ける",
  },
  recruiter: {
    university: "大学名", division: "ディビジョン", team: "チーム", men: "男子", women: "女子", both: "男女",
    title: "役職", state: "州", website: "ウェブサイト", verified: "確認済み", unverified: "未確認",
    unverifiedNote: "所属が運営により確認されていないアカウントです。",
    universityChangeNote: "大学名を変更すると、運営が再確認するまで「未確認」に戻ります。",
  },
  profile: {
    editTitle: "プロフィール編集", displayNameEn: "英語表記の名前", bio: "自己紹介", view: "プロフィールを見る",
    message: "メッセージを送る", watch: "気になる選手に追加", unwatch: "気になる選手から外す", block: "ブロック", unblock: "ブロック解除",
    report: "通報", reportReason: "通報の理由", reported: "通報を受け付けました", cannotContact: "この相手には現在メッセージを送れません",
    blocked: "ブロック中です",
    committedTo: "契約済み（{university}）",
    committedNote: "この選手は大学と正式に契約しています。契約した大学のリクルーター以外はメッセージを送れません。",
    committedOther: "この選手はほかの大学と正式に契約したため、メッセージを送れません。",
  },
  search: { title: "選手を探す", keyword: "キーワード", utrMin: "UTR 下限", utrMax: "UTR 上限", any: "指定なし", results: "件", },
  feed: { title: "フィード", placeholder: "近況、試合結果、募集情報などを投稿", post: "投稿する", videoOptional: "動画 URL（任意）" },
  messages: {
    title: "メッセージ", placeholder: "メッセージを入力（自動で翻訳されます）", original: "原文", translated: "翻訳",
    translationNote: "翻訳はモックです（本番では翻訳 API に置き換えます）", empty: "まだ会話はありません",
  },
  watchlist: { title: "気になる選手", note: "メモ" },
  mail: { title: "受信メール（モック）", note: "メール送信はモックです。実際には送信されず、ここに記録されます。" },
};

export type Dict = typeof ja;

const en: Dict = {
  appName: "Tennis Bridge",
  tagline: "Connecting Japanese student tennis players with U.S. college tennis programs",
  heroLead:
    "Players showcase their profiles and results. College coaches search by criteria and send messages — with automatic translation.",
  nav: { feed: "Feed", players: "Find players", recruiters: "College coaches", messages: "Messages", watchlist: "Watchlist", mail: "Mail (mock)", profile: "Profile", logout: "Log out", login: "Log in", signup: "Sign up" },
  role: { player: "Player", recruiter: "College recruiter" },
  auth: {
    email: "Email", password: "Password (8+ characters)", name: "Display name", roleQuestion: "I am a…",
    loginTitle: "Log in", signupTitle: "Sign up", noAccount: "No account yet?", haveAccount: "Already have an account?",
    invalid: "Invalid email or password", signupFailed: "Sign-up failed",
    minorNote: "If you are under 18, please get consent from a parent or guardian before signing up.",
  },
  common: { save: "Save", saved: "Saved", send: "Send", delete: "Delete", search: "Search", none: "Nothing yet", back: "Back", invalidInput: "Please check your input", error: "Something went wrong" },
  player: {
    gender: "Gender", male: "Men", female: "Women", gradYear: "Graduation year", prefecture: "Prefecture", school: "School",
    handedness: "Plays", right: "Right-handed", left: "Left-handed", backhand: "Backhand", one: "One-handed", two: "Two-handed",
    height: "Height (cm)", utr: "UTR", jta: "Japan ranking / results", itf: "ITF junior ranking", gpa: "GPA",
    english: "English test", major: "Intended major", video: "Video URL", achievements: "Achievements",
    isPublic: "Show my profile in search results", allowUnverified: "Accept messages from unverified recruiters",
  },
  recruiter: {
    university: "University", division: "Division", team: "Team", men: "Men", women: "Women", both: "Men & Women",
    title: "Title", state: "State", website: "Website", verified: "Verified", unverified: "Unverified",
    unverifiedNote: "This account's affiliation has not been verified yet.",
    universityChangeNote: "Changing your university resets your status to unverified until it is re-checked.",
  },
  profile: {
    editTitle: "Edit profile", displayNameEn: "Name in English", bio: "About", view: "View profile",
    message: "Send message", watch: "Add to watchlist", unwatch: "Remove from watchlist", block: "Block", unblock: "Unblock",
    report: "Report", reportReason: "Reason for report", reported: "Report submitted", cannotContact: "You can't message this user right now",
    blocked: "Blocked",
    committedTo: "Committed ({university})",
    committedNote: "This player has formally committed to a college. Only recruiters from that college can message them.",
    committedOther: "This player has committed to another college, so you can no longer send messages.",
  },
  search: { title: "Find players", keyword: "Keyword", utrMin: "Min UTR", utrMax: "Max UTR", any: "Any", results: "results" },
  feed: { title: "Feed", placeholder: "Share news, match results, or recruiting info", post: "Post", videoOptional: "Video URL (optional)" },
  messages: {
    title: "Messages", placeholder: "Type a message (translated automatically)", original: "Original", translated: "Translation",
    translationNote: "Translation is a mock (to be replaced with a translation API in production)", empty: "No conversations yet",
  },
  watchlist: { title: "Watchlist", note: "Note" },
  mail: { title: "Inbox (mock)", note: "Email sending is mocked. Nothing is actually sent; messages are recorded here." },
};

export async function getDict(): Promise<{ locale: Locale; t: Dict }> {
  const locale = await getLocale();
  return { locale, t: locale === "en" ? en : ja };
}
