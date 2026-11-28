/**
 * Page metadata builder: title, description, canonical, hreflang alternates, Open Graph, Twitter.
 * Every public page calls buildMetadata() from generateMetadata().
 */
import type { Metadata } from "next";
import { hreflangOf, routing, type AppPathname, type Locale } from "@/i18n/routing";

export const SITE_NAME = "3dino";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function absoluteUrl(path: string) {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export type Href = AppPathname | { pathname: AppPathname; params: Record<string, string> };

/** Localized path for an internal route, e.g. ("/imprimantes-3d", "en") → "/en/3d-printers". */
export function localizedPath(href: Href, locale: Locale): string {
  const pathname = typeof href === "string" ? href : href.pathname;
  const params = typeof href === "string" ? {} : href.params;
  const entry = routing.pathnames[pathname] as string | Record<string, string>;
  let path = typeof entry === "string" ? entry : entry[locale];
  for (const [k, v] of Object.entries(params)) path = path.replace(`[${k}]`, encodeURIComponent(v));
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

const OG_LOCALE: Record<Locale, string> = { fr: "fr_MA", en: "en_US" };

type Args = {
  locale: Locale;
  href: Href;
  title: string;
  description: string;
  /** Languages this page exists in (default: all). Missing ones get no hreflang. */
  locales?: Locale[];
  /** Explicit path per language when slugs differ (blog posts). Overrides `href`. */
  alternateUrls?: Partial<Record<Locale, string>>;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
};

export function buildMetadata({ locale, href, title, description, locales, alternateUrls, image, noindex, type = "website" }: Args): Metadata {
  const available = alternateUrls ? (Object.keys(alternateUrls) as Locale[]) : (locales ?? [...routing.locales]);
  const pathFor = (l: Locale) => alternateUrls?.[l] ?? localizedPath(href, l);
  const languages: Record<string, string> = {};
  for (const l of routing.locales) if (available.includes(l)) languages[hreflangOf[l]] = absoluteUrl(pathFor(l));
  const xDefaultLocale = available.includes(routing.defaultLocale) ? routing.defaultLocale : available[0];
  if (xDefaultLocale) languages["x-default"] = absoluteUrl(pathFor(xDefaultLocale));
  const canonical = absoluteUrl(pathFor(locale));

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      type,
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
