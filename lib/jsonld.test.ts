import { expect, test, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://3dino.ma");
const { articleLd, breadcrumbLd, faqLd, organizationLd, productLd } = await import("./jsonld");

const product = {
  slug: "bambu-lab-a1", fullName: "Bambu Lab A1", brand: "Bambu Lab", priceMad: 4930, availability: "in_stock" as const,
  imageUrls: ["https://x.convex.cloud/a.jpg"], t: { shortDescription: "Imprimante" }, specs: [],
};

test("productLd: MAD offer, InStock, canonical URL, no rating when there are no reviews", () => {
  const ld = productLd(product, "fr", { count: 0, average: 0 }) as Record<string, any>;
  expect(ld["@type"]).toBe("Product");
  expect(ld.offers).toMatchObject({ "@type": "Offer", priceCurrency: "MAD", price: 4930, availability: "https://schema.org/InStock", url: "https://3dino.ma/imprimantes-3d/bambu-lab-a1" });
  expect(ld.brand).toEqual({ "@type": "Brand", name: "Bambu Lab" });
  expect(ld.aggregateRating).toBeUndefined();
});

test("productLd: preorder → PreOrder; reviews → aggregateRating", () => {
  const ld = productLd({ ...product, availability: "preorder" }, "en", { count: 3, average: 4.7 }) as Record<string, any>;
  expect(ld.offers.availability).toBe("https://schema.org/PreOrder");
  expect(ld.offers.url).toBe("https://3dino.ma/en/3d-printers/bambu-lab-a1");
  expect(ld.aggregateRating).toEqual({ "@type": "AggregateRating", ratingValue: 4.7, reviewCount: 3 });
});

test("faqLd lists every question with its answer", () => {
  const ld = faqLd([{ q: "Q1", a: "A1" }]) as Record<string, any>;
  expect(ld.mainEntity).toEqual([{ "@type": "Question", name: "Q1", acceptedAnswer: { "@type": "Answer", text: "A1" } }]);
});

test("breadcrumbLd numbers positions from 1 with absolute URLs", () => {
  const ld = breadcrumbLd([{ name: "Accueil", url: "/" }, { name: "Imprimantes", url: "/imprimantes-3d" }]) as Record<string, any>;
  expect(ld.itemListElement[1]).toEqual({ "@type": "ListItem", position: 2, name: "Imprimantes", item: "https://3dino.ma/imprimantes-3d" });
});

test("articleLd carries headline, dates, language and publisher", () => {
  const ld = articleLd({ title: "T", excerpt: "E", publishAt: 0, updatedAt: 1000, author: "3dino", coverUrl: null, locale: "en", path: "/en/blog/x" }) as Record<string, any>;
  expect(ld).toMatchObject({ "@type": "Article", headline: "T", inLanguage: "en", datePublished: "1970-01-01T00:00:00.000Z", mainEntityOfPage: "https://3dino.ma/en/blog/x" });
  expect(ld.publisher.name).toBe("3dino");
});

test("organizationLd is a Store in Casablanca serving Morocco", () => {
  const ld = organizationLd({ city: "Casablanca", email: "contact@3dino.ma", whatsappNumber: "212600000000", sameAs: ["https://instagram.com/3dino.ma"] }) as Record<string, any>;
  expect(ld["@type"]).toBe("Store");
  expect(ld.address).toMatchObject({ addressLocality: "Casablanca", addressCountry: "MA" });
  expect(ld.areaServed).toEqual({ "@type": "Country", name: "Morocco" });
  expect(ld.telephone).toBe("+212600000000");
});
