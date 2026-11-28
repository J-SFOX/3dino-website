/** Builds sitemap.xml entries with hreflang alternates. Pure function (tested); app/sitemap.ts feeds it data. */
import type { MetadataRoute } from "next";
import { BRANDS } from "./business";
import { hreflangOf, routing, type AppPathname, type Locale } from "@/i18n/routing";
import { absoluteUrl, localizedPath, type Href } from "./seo";

type Input = {
  products: { slug: string; hasEnglish: boolean; updatedAt: number }[];
  posts: { locale: Locale; slug: string; updatedAt: number; translations: Partial<Record<Locale, string>> }[];
  categories: { slug: string; hasEnglish: boolean }[];
  reviewsCount: number;
};

const STATIC: { path: AppPathname; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, freq: "daily" },
  { path: "/imprimantes-3d", priority: 0.9, freq: "daily" },
  { path: "/debuter-impression-3d", priority: 0.8, freq: "monthly" },
  { path: "/professionnels", priority: 0.8, freq: "monthly" },
  { path: "/quelle-imprimante-3d-choisir", priority: 0.8, freq: "monthly" },
  { path: "/blog", priority: 0.7, freq: "daily" },
  { path: "/faq", priority: 0.6, freq: "monthly" },
  { path: "/livraison-garantie", priority: 0.5, freq: "monthly" },
  { path: "/a-propos", priority: 0.4, freq: "yearly" },
  { path: "/contact", priority: 0.4, freq: "yearly" },
  { path: "/mentions-legales", priority: 0.1, freq: "yearly" },
  { path: "/cgv", priority: 0.1, freq: "yearly" },
  { path: "/confidentialite", priority: 0.1, freq: "yearly" },
];

function entry(paths: Partial<Record<Locale, string>>, locale: Locale, extra: Partial<MetadataRoute.Sitemap[number]>): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) if (paths[l]) languages[hreflangOf[l]] = absoluteUrl(paths[l]!);
  const xd = paths[routing.defaultLocale] ?? paths[locale];
  if (xd) languages["x-default"] = absoluteUrl(xd);
  return { url: absoluteUrl(paths[locale]!), alternates: { languages }, ...extra };
}

/** One entry per (page, language), each listing all its language versions. */
function forLocales(href: Href, locales: readonly Locale[], extra: Partial<MetadataRoute.Sitemap[number]>) {
  const paths = Object.fromEntries(locales.map((l) => [l, localizedPath(href, l)])) as Partial<Record<Locale, string>>;
  return locales.map((l) => entry(paths, l, extra));
}

export function buildSitemap(input: Input): MetadataRoute.Sitemap {
  const all = routing.locales;
  const out: MetadataRoute.Sitemap = [];
  for (const s of STATIC) out.push(...forLocales(s.path, all, { changeFrequency: s.freq, priority: s.priority }));
  if (input.reviewsCount > 0) out.push(...forLocales("/avis", all, { changeFrequency: "weekly", priority: 0.6 }));
  for (const b of BRANDS) out.push(...forLocales({ pathname: "/imprimantes-3d/[slug]", params: { slug: b.slug } }, all, { changeFrequency: "weekly", priority: 0.8 }));
  for (const p of input.products) {
    const locales = p.hasEnglish ? all : (["fr"] as const);
    out.push(...forLocales({ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }, locales, { changeFrequency: "daily", priority: 0.9, lastModified: new Date(p.updatedAt) }));
  }
  for (const c of input.categories) {
    const locales = c.hasEnglish ? all : (["fr"] as const);
    out.push(...forLocales({ pathname: "/blog/categorie/[category]", params: { category: c.slug } }, locales, { changeFrequency: "weekly", priority: 0.5 }));
  }
  for (const p of input.posts) {
    const paths = Object.fromEntries(
      Object.entries(p.translations).map(([l, slug]) => [l, localizedPath({ pathname: "/blog/[slug]", params: { slug: slug! } }, l as Locale)]),
    ) as Partial<Record<Locale, string>>;
    out.push(entry(paths, p.locale, { changeFrequency: "monthly", priority: 0.6, lastModified: new Date(p.updatedAt) }));
  }
  return out;
}
