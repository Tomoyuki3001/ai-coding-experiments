import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { logout, setLocale } from "@/app/actions";
import { getViewer, type Role } from "@/lib/session";

type NavItem = { href: string; key: string; roles: Role[] };

const NAV: NavItem[] = [
  { href: "/home", key: "home", roles: ["player", "recruiter", "parent", "admin"] },
  { href: "/search", key: "search", roles: ["recruiter", "admin"] },
  { href: "/watchlist", key: "watchlist", roles: ["recruiter"] },
  { href: "/universities", key: "universities", roles: ["player", "recruiter", "parent", "admin"] },
  { href: "/events", key: "events", roles: ["player", "recruiter", "parent", "admin"] },
  { href: "/messages", key: "messages", roles: ["player", "recruiter"] },
  { href: "/guardian", key: "guardian", roles: ["parent"] },
  { href: "/admin", key: "admin", roles: ["admin"] },
];

export async function Header() {
  const [viewer, t, locale] = await Promise.all([getViewer(), getTranslations(), getLocale()]);

  let unread = 0;
  if (viewer && (viewer.profile.role === "player" || viewer.profile.role === "recruiter")) {
    const { count } = await viewer.supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", viewer.user.id)
      .is("read_at", null);
    unread = count ?? 0;
  }

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href={viewer ? "/home" : "/"} className="flex items-center gap-2 font-bold text-court">
          <span aria-hidden className="inline-block h-5 w-5 rounded-full border-2 border-court bg-ball" />
          {t("common.appName")}
        </Link>

        {viewer && (
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {NAV.filter((n) => n.roles.includes(viewer.profile.role)).map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-2.5 py-1.5 text-neutral-700 hover:bg-court-light hover:text-court-dark">
                {t(`nav.${n.key}`)}
                {n.key === "messages" && unread > 0 && (
                  <span className="ml-1 rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">{unread}</span>
                )}
              </Link>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-3 text-sm">
          <form action={setLocale} className="flex overflow-hidden rounded-md border border-neutral-300">
            {(["ja", "en"] as const).map((l) => (
              <button
                key={l}
                name="locale"
                value={l}
                aria-pressed={locale === l}
                className={`px-2.5 py-1 text-xs font-semibold ${locale === l ? "bg-court text-white" : "bg-white text-neutral-600 hover:bg-neutral-50"}`}
              >
                {l === "ja" ? "日本語" : "English"}
              </button>
            ))}
          </form>

          {viewer ? (
            <>
              <Link href="/settings" className="text-neutral-700 hover:text-court">
                {viewer.profile.display_name}
                <span className="ml-1 text-xs text-neutral-500">({t(`role.${viewer.profile.role}`)})</span>
              </Link>
              <form action={logout}>
                <button className="text-neutral-500 hover:text-neutral-800">{t("common.logout")}</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-neutral-700 hover:text-court">
                {t("common.login")}
              </Link>
              <Link href="/signup" className="btn-primary !py-1.5">
                {t("common.signup")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
