import { getTranslations } from "next-intl/server";
import { toggleFollow } from "@/app/[locale]/social-actions";
import { btn, btnSecondary } from "./ui";

export async function FollowButton({
  locale,
  targetId,
  following,
  returnTo,
}: {
  locale: string;
  targetId: string;
  following: boolean;
  returnTo: string;
}) {
  const t = await getTranslations("social");
  return (
    <form action={toggleFollow}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="target_id" value={targetId} />
      <input type="hidden" name="mode" value={following ? "unfollow" : "follow"} />
      <input type="hidden" name="return_to" value={returnTo} />
      <button className={following ? btnSecondary : btn}>{following ? t("following") : t("follow")}</button>
    </form>
  );
}
