import { getTranslations } from "next-intl/server";
import { Alert } from "./ui";

const known = new Set(["sign_in_failed", "not_allowed", "unknown"]);

export async function FormError({ code }: { code?: string | string[] }) {
  if (!code || Array.isArray(code)) return null;
  const t = await getTranslations("errors");
  return <Alert tone="error">{t(known.has(code) ? code : "unknown")}</Alert>;
}
