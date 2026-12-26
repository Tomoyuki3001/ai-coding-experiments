import { getTranslations } from "next-intl/server";
import { uploadIdentityDocument } from "@/app/[locale]/onboarding/actions";
import { btn, input } from "./ui";

export async function IdUploadForm({ locale, returnTo }: { locale: string; returnTo: "/onboarding" | "/guardian" }) {
  const t = await getTranslations("onboarding");
  return (
    <form action={uploadIdentityDocument} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="return_to" value={returnTo} />
      <input className={input} type="file" name="document" accept="image/png,image/jpeg,image/webp,application/pdf" required />
      <p className="text-xs text-gray-500">{t("uploadHelp")}</p>
      <button className={btn}>{t("upload")}</button>
    </form>
  );
}
