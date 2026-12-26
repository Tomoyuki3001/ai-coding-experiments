import { getTranslations } from "next-intl/server";
import type { VerificationStatus } from "@/lib/session";
import { Badge } from "./ui";

const color: Record<VerificationStatus, "green" | "amber" | "gray" | "red" | "blue"> = {
  draft: "gray",
  pending_guardian: "amber",
  under_review: "blue",
  approved: "green",
  rejected: "red",
};

export async function StatusBadge({ status }: { status: VerificationStatus }) {
  const t = await getTranslations("status");
  return <Badge color={color[status]}>{t(status)}</Badge>;
}
