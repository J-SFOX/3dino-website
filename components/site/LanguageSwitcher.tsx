"use client";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const LABEL: Record<string, string> = { fr: "FR", en: "EN" };

/**
 * Links to the same page in the other language. Blog posts have different slugs per language,
 * so on a post page we link to the other language's blog home instead (the post itself
 * declares its real translation through hreflang).
 */
export function LanguageSwitcher({ label, className }: { label: string; className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  return (
    <nav aria-label={label} className={cn("flex items-center gap-1 text-sm font-semibold", className)}>
      {routing.locales.map((l) => {
        const active = l === locale;
        const href = (pathname === "/blog/[slug]" || pathname === "/merci/[order]"
          ? { pathname: pathname === "/blog/[slug]" ? "/blog" : "/" }
          : { pathname, params }) as Parameters<typeof Link>[0]["href"];
        return (
          <Link key={l} href={href} locale={l} hrefLang={l} aria-current={active ? "true" : undefined} className={cn("rounded-full px-2.5 py-1.5", active ? "bg-ink text-white" : "text-ink-soft hover:bg-paper")}>
            {LABEL[l]}
          </Link>
        );
      })}
    </nav>
  );
}
