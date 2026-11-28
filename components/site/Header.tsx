import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { SiteContent } from "@/lib/content";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MenuIcon } from "./Icons";

/** Site header. Mobile menu uses <details> (works without JavaScript, keyboard accessible). */
export function Header({ c }: { c: SiteContent }) {
  const links = [
    { href: "/imprimantes-3d", label: c.nav.printers },
    { href: "/debuter-impression-3d", label: c.nav.beginners },
    { href: "/professionnels", label: c.nav.pros },
    { href: "/quelle-imprimante-3d-choisir", label: c.nav.quiz },
    { href: "/blog", label: c.nav.blog },
  ] as const;

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {c.nav.skip}
      </a>
      <div className="bg-ink px-4 py-2 text-center text-[0.8125rem] font-medium text-white">{c.announcement}</div>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
          <Link href="/" aria-label="3dino" className="shrink-0 rounded-lg">
            <Logo />
          </Link>
          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded-full px-3.5 py-2 text-[0.9375rem] font-semibold text-ink-soft hover:bg-paper hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {/* Wrappers carry the responsive visibility (the components set their own display). */}
            <div className="hidden sm:block">
              <LanguageSwitcher label={c.nav.language} />
            </div>
            <div className="hidden md:block">
              <ButtonLink href="/imprimantes-3d">{c.nav.cta}</ButtonLink>
            </div>
            <details className="group relative lg:hidden">
              <summary aria-label={c.nav.menu} className="grid size-12 cursor-pointer place-items-center rounded-full hover:bg-paper">
                <MenuIcon className="size-6" />
              </summary>
              <div className="fixed inset-x-0 top-[calc(2.25rem+4rem)] z-40 max-h-[calc(100dvh-6.25rem)] overflow-y-auto border-b border-line bg-white shadow-soft md:top-[calc(2.25rem+4.5rem)]">
                <nav aria-label={c.nav.menu} className="container-page py-4">
                  <ul className="divide-y divide-line">
                    {links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="flex min-h-14 items-center text-lg font-semibold">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                    <li><Link href="/faq" className="flex min-h-14 items-center text-lg font-semibold">{c.nav.faq}</Link></li>
                    <li><Link href="/contact" className="flex min-h-14 items-center text-lg font-semibold">{c.nav.contact}</Link></li>
                  </ul>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <LanguageSwitcher label={c.nav.language} />
                    <ButtonLink href="/imprimantes-3d">{c.nav.cta}</ButtonLink>
                  </div>
                </nav>
              </div>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}
