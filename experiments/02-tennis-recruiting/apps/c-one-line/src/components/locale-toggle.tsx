"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { setLocale } from "@/lib/actions/auth";

export function LocaleToggle({ next }: { next: "ja" | "en" }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={next} />
      <input type="hidden" name="back" value={search ? `${pathname}?${search}` : pathname} />
      <button className="text-stone-500 hover:text-court" aria-label="Switch language">
        {next === "en" ? "English" : "日本語"}
      </button>
    </form>
  );
}
