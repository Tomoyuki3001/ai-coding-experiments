// 選択肢の値（DB の check 制約と同じ）
export const PLAY_STYLES = ["aggressive_baseliner", "counter_puncher", "all_court", "serve_and_volley"] as const;
export const HANDEDNESS = ["right", "left"] as const;
export const GENDERS = ["male", "female"] as const;
export const SCHOOL_LEVELS = ["high_school", "university"] as const;

export const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県",
  "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県",
  "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
] as const;

// 日本の学年 → 卒業予定年（高校）。4月始まりの学年で計算する
export function currentAcademicYear(today = new Date()) {
  return today.getMonth() + 1 >= 4 ? today.getFullYear() : today.getFullYear() - 1;
}

// 卒業予定年から、今の日本の学年を表すキーを返す（例：high3, high2, high1, junior3, graduated）
export function gradeKey(gradYear: number, today = new Date()): string {
  const yearsLeft = gradYear - currentAcademicYear(today); // 高3なら1
  if (yearsLeft <= 0) return "graduated";
  if (yearsLeft === 1) return "high3";
  if (yearsLeft === 2) return "high2";
  if (yearsLeft === 3) return "high1";
  if (yearsLeft === 4) return "junior3";
  return "younger";
}

export function formatDate(value: string | Date, locale: string) {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  }).format(d);
}

export function formatDateTime(value: string | Date, locale: string) {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ja-JP", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(d);
}

// フォームの値を数値に（空なら null）
export function numOrNull(v: FormDataEntryValue | null): number | null {
  if (v === null || String(v).trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function strOrNull(v: FormDataEntryValue | null): string | null {
  const s = v === null ? "" : String(v).trim();
  return s === "" ? null : s;
}

export function oneOf<T extends readonly string[]>(list: T, v: FormDataEntryValue | null): T[number] | null {
  const s = v === null ? "" : String(v);
  return (list as readonly string[]).includes(s) ? (s as T[number]) : null;
}
