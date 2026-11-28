/**
 * schema.org structured data (JSON-LD) for rich results:
 * Organization/Store (all pages), Product + Offer (product pages), FAQPage, Article, BreadcrumbList.
 */
import type { Locale } from "@/i18n/routing";
import { absoluteUrl, localizedPath, SITE_NAME } from "./seo";

type Json = Record<string, unknown>;

export function organizationLd(s: { city: string; email?: string; phone?: string; whatsappNumber?: string; sameAs?: string[] }): Json {
  const tel = s.phone ? s.phone.replace(/\s/g, "") : s.whatsappNumber ? `+${s.whatsappNumber}` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": absoluteUrl("/#organization"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg"),
    image: absoluteUrl("/opengraph-image"),
    description: "Imprimantes 3D Bambu Lab et Creality au Maroc : conseil, livraison, installation et support.",
    ...(s.email ? { email: s.email } : {}),
    ...(tel ? { telephone: tel } : {}),
    address: { "@type": "PostalAddress", addressLocality: s.city, addressCountry: "MA" },
    areaServed: { "@type": "Country", name: "Morocco" },
    currenciesAccepted: "MAD",
    paymentAccepted: "Cash",
    ...(s.sameAs?.length ? { sameAs: s.sameAs } : {}),
  };
}

const AVAILABILITY = {
  in_stock: "https://schema.org/InStock",
  preorder: "https://schema.org/PreOrder",
  unavailable: "https://schema.org/OutOfStock",
} as const;

type ProductInput = {
  slug: string;
  fullName: string;
  brand: string;
  priceMad: number;
  availability: keyof typeof AVAILABILITY;
  imageUrls: string[];
  t: { shortDescription: string };
};

export function productLd(p: ProductInput, locale: Locale, rating: { count: number; average: number }): Json {
  const url = absoluteUrl(localizedPath({ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }, locale));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.fullName,
    description: p.t.shortDescription,
    sku: p.slug,
    brand: { "@type": "Brand", name: p.brand },
    ...(p.imageUrls.length ? { image: p.imageUrls } : {}),
    offers: {
      "@type": "Offer",
      url,
      price: p.priceMad,
      priceCurrency: "MAD",
      availability: AVAILABILITY[p.availability],
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl("/#organization") },
      areaServed: { "@type": "Country", name: "Morocco" },
    },
    ...(rating.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count } } : {}),
  };
}

export function faqLd(items: { q: string; a: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.url) })),
  };
}

export function articleLd(a: { title: string; excerpt: string; publishAt: number; updatedAt: number; author: string; coverUrl: string | null; locale: Locale; path: string }): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    inLanguage: a.locale,
    datePublished: new Date(a.publishAt).toISOString(),
    dateModified: new Date(Math.max(a.updatedAt, a.publishAt)).toISOString(),
    author: { "@type": "Organization", name: a.author },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
    mainEntityOfPage: absoluteUrl(a.path),
    ...(a.coverUrl ? { image: [a.coverUrl] } : {}),
  };
}
