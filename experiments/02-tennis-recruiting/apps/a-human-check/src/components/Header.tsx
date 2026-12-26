import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { signOut } from "@/app/[locale]/actions";
import { Link } from "@/i18n/navigation";
import { paren } from "@/lib/format";
import { getSession, type Role } from "@/lib/session";
import { LocaleSwitcher } from "./LocaleSwitcher";

const navByRole: Record<Role, { href: string; key: string }[]> = {
  player: [
    { href: "/home", key: "home" },
    { href: "/universities", key: "universities" },
    { href: "/events", key: "events" },
    { href: "/messages", key: "messages" },
    { href: "/me/profile", key: "profile" },
    { href: "/onboarding", key: "verification" },
    { href: "/settings", key: "settings" },
  ],
  recruiter: [
    { href: "/home", key: "home" },
    { href: "/search", key: "search" },
    { href: "/watchlist", key: "watchlist" },
    { href: "/events", key: "events" },
    { href: "/universities", key: "universities" },
    { href: "/messages", key: "messages" },
    { href: "/onboarding", key: "verification" },
    { href: "/settings", key: "settings" },
  ],
  guardian: [
    { href: "/guardian", key: "guardian" },
    { href: "/settings", key: "settings" },
  ],
  admin: [
    { href: "/admin/verifications", key: "adminVerifications" },
    { href: "/admin/commitments", key: "adminCommitments" },
    { href: "/admin/reports", key: "adminReports" },
    { href: "/admin/settings", key: "adminSettings" },
    { href: "/dev/mailbox", key: "mailbox" },
  ],
};

export async function Header() {
  const t = await getTranslations("nav");
  const locale = await getLocale();
  const { profile } = await getSession();

  return (
    <header className="bg-brand text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          🎾 {t("brand")}
        </Link>
        <nav className="flex flex-1 flex-wrap gap-x-4 gap-y-1 text-sm">
          {profile
            ? navByRole[profile.role].map((item) => (
                <Link key={item.href} href={item.href} className="hover:underline">
                  {t(item.key)}
                </Link>
              ))
            : null}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <Suspense>
            <LocaleSwitcher />
          </Suspense>
          {profile ? (
            <>
              <span className="hidden sm:inline">
                {profile.display_name}
                {paren(locale, t(`role.${profile.role}`))}
              </span>
              <form action={signOut}>
                <input type="hidden" name="locale" value={locale} />
                <button className="rounded border border-white/40 px-2 py-1 hover:bg-white/10">{t("logout")}</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                {t("login")}
              </Link>
              <Link href="/signup" className="rounded bg-white px-2 py-1 font-medium text-brand">
                {t("signup")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
