// 公開デモのアカウント。誰でも使える前提の値で、秘密ではない。
// できることは DB の権限で絞り、パスワードやメールの変更も DB が拒否する（migrations の public_demo）
export const DEMO_PASSWORD = "password123";
export const demoAccounts = [
  { key: "coach", email: "coach.miller@pcu.example" },
  { key: "minor", email: "player16@demo.example" },
  { key: "guardian", email: "guardian16@demo.example" },
  { key: "adult", email: "player04@demo.example" },
  { key: "unverified", email: "d.kim@cascade.example" },
] as const;
