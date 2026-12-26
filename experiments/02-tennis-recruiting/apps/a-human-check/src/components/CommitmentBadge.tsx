import { getTranslations } from "next-intl/server";
import { Badge } from "./ui";

type Props = {
  locale: string;
  player: { committed_university_name: string | null; committed_university_name_ja: string | null };
};

// 「契約済み（大学名）」。未契約なら何も出さない
export async function CommitmentBadge({ locale, player }: Props) {
  if (!player.committed_university_name) return null;
  const t = await getTranslations("player");
  const name = locale === "ja" ? player.committed_university_name_ja ?? player.committed_university_name : player.committed_university_name;
  return <Badge color="blue">{t("committedTo", { university: name })}</Badge>;
}
