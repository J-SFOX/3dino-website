import { defineRouting } from "next-intl/routing";

/**
 * Locales and translated URLs.
 * - French is the main market language and has no prefix ("/imprimantes-3d").
 * - English lives under "/en" with English slugs ("/en/3d-printers").
 * - Arabic ("ar", RTL) is planned: add it to `locales`, add messages/ar.json and an "ar" entry per path.
 * Keys are the internal (French) paths = the folder names under app/[locale].
 */
export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed",
  localeDetection: false, // never redirect Google or visitors away from the URL they asked for
  pathnames: {
    "/": "/",
    "/imprimantes-3d": { fr: "/imprimantes-3d", en: "/3d-printers" },
    "/imprimantes-3d/[slug]": { fr: "/imprimantes-3d/[slug]", en: "/3d-printers/[slug]" },
    "/debuter-impression-3d": { fr: "/debuter-impression-3d", en: "/beginners" },
    "/professionnels": { fr: "/professionnels", en: "/business" },
    "/quelle-imprimante-3d-choisir": { fr: "/quelle-imprimante-3d-choisir", en: "/which-3d-printer" },
    "/avis": { fr: "/avis", en: "/reviews" },
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    "/blog/categorie/[category]": { fr: "/blog/categorie/[category]", en: "/blog/category/[category]" },
    "/blog/tag/[tag]": "/blog/tag/[tag]",
    "/faq": "/faq",
    "/livraison-garantie": { fr: "/livraison-garantie", en: "/delivery-warranty" },
    "/a-propos": { fr: "/a-propos", en: "/about" },
    "/contact": "/contact",
    "/mentions-legales": { fr: "/mentions-legales", en: "/legal-notice" },
    "/cgv": { fr: "/cgv", en: "/terms" },
    "/confidentialite": { fr: "/confidentialite", en: "/privacy" },
    "/merci/[order]": { fr: "/merci/[order]", en: "/thank-you/[order]" },
    "/styleguide": "/styleguide",
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

/** Text direction per locale (ready for Arabic). */
export const localeDir = (locale: string): "ltr" | "rtl" => (locale === "ar" ? "rtl" : "ltr");

/** BCP-47 tags used in <html lang> and hreflang. */
export const hreflangOf: Record<Locale, string> = { fr: "fr-MA", en: "en" };
