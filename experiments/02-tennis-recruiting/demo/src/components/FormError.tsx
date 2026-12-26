import { getTranslations } from "next-intl/server";
import { Alert } from "./ui";

const known = new Set([
  "invalid_credentials",
  "invalid_input",
  "invalid_birth_date",
  "email_taken",
  "domain_mismatch",
  "invitation_invalid",
  "invitation_email_mismatch",
  "weak_password",
  "upload_failed",
  "not_allowed",
  "unknown",
]);

export async function FormError({ code }: { code?: string | string[] }) {
  if (!code || Array.isArray(code)) return null;
  const t = await getTranslations("errors");
  return <Alert tone="error">{t(known.has(code) ? code : "unknown")}</Alert>;
}
