import Link from "next/link";
import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import { logout } from "@/lib/actions/auth";
import { LocaleToggle } from "./locale-toggle";

export async function Header() {
  const viewer = await getViewer();
  const { locale, t } = await getDict();
  const links = viewer
    ? [
        { href: "/feed", label: t.nav.feed },
        { href: "/players", label: t.nav.players },
        { href: "/recruiters", label: t.nav.recruiters },
        { href: "/messages", label: t.nav.messages },
        ...(viewer.profile.role === "recruiter" ? [{ href: "/watchlist", label: t.nav.watchlist }] : []),
        { href: "/mail", label: t.nav.mail },
      ]
    : [];

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href={viewer ? "/feed" : "/"} className="flex items-center gap-2 font-bold text-court">
          <span aria-hidden className="inline-block h-5 w-5 rounded-full bg-ball ring-2 ring-court" />
          {t.appName}
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-stone-600 hover:text-court">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <Suspense>
            <LocaleToggle next={locale === "ja" ? "en" : "ja"} />
          </Suspense>
          {viewer ? (
            <>
              <Link href={`/u/${viewer.profile.id}`} className="font-medium hover:text-court">
                {viewer.profile.display_name}
                <span className="ml-1 text-xs text-stone-400">({t.role[viewer.profile.role]})</span>
              </Link>
              <form action={logout}>
                <button className="text-stone-500 hover:text-red-600">{t.nav.logout}</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-court">{t.nav.login}</Link>
              <Link href="/signup" className="btn">{t.nav.signup}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
