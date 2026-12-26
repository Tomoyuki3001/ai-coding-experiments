// 日本の学年と、高校の卒業（予定）年の換算
// 学年度は4月始まり。高校は3月に卒業する。

export type SchoolLevel = "junior_high" | "high_school" | "university";

export function currentSchoolYear(today = new Date()): number {
  // 1〜3月は前年度
  return today.getMonth() + 1 >= 4 ? today.getFullYear() : today.getFullYear() - 1;
}

// 中学・高校は学年から高校の卒業年を計算する。大学生は本人が入力した高校の卒業年を使う
export function computeGradYear(level: SchoolLevel, grade: number, hsGradYearInput: number | null, today = new Date()) {
  const sy = currentSchoolYear(today);
  if (level === "high_school") return sy + (3 - grade) + 1;
  if (level === "junior_high") return sy + (3 - grade) + 3 + 1;
  return hsGradYearInput;
}

// 米国の学年（9〜12年生）への換算。表示用
export function usGrade(level: SchoolLevel, grade: number): string | null {
  if (level === "junior_high" && grade === 3) return "9th grade (Freshman)";
  if (level === "high_school") return ["10th grade (Sophomore)", "11th grade (Junior)", "12th grade (Senior)"][grade - 1] ?? null;
  return null;
}

export function ageOn(birthDate: string, today = new Date()): number {
  const b = new Date(birthDate + "T00:00:00");
  let age = today.getFullYear() - b.getFullYear();
  const m = today.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < b.getDate())) age--;
  return age;
}
