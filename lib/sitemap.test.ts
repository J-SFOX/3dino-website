import { expect, test, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://3dino.ma");
const { buildSitemap } = await import("./sitemap");

const entries = buildSitemap({
  products: [{ slug: "bambu-lab-a1", hasEnglish: true, updatedAt: 0 }, { slug: "fr-only", hasEnglish: false, updatedAt: 0 }],
  posts: [{ locale: "fr", slug: "guide", updatedAt: 0, translations: { fr: "guide", en: "guide-en" } }, { locale: "en", slug: "guide-en", updatedAt: 0, translations: { fr: "guide", en: "guide-en" } }],
  categories: [{ slug: "guides", hasEnglish: true }],
  reviewsCount: 0,
});
const urls = entries.map((e) => e.url);

test("static pages exist in both languages with hreflang alternates", () => {
  const home = entries.find((e) => e.url === "https://3dino.ma/");
  expect(home?.alternates?.languages).toEqual({ "fr-MA": "https://3dino.ma/", en: "https://3dino.ma/en", "x-default": "https://3dino.ma/" });
  expect(urls).toContain("https://3dino.ma/en/3d-printers");
});

test("products, brands, posts and categories are listed", () => {
  expect(urls).toEqual(expect.arrayContaining([
    "https://3dino.ma/imprimantes-3d/bambu-lab-a1", "https://3dino.ma/en/3d-printers/bambu-lab-a1",
    "https://3dino.ma/imprimantes-3d/bambu-lab", "https://3dino.ma/blog/guide", "https://3dino.ma/en/blog/guide-en",
    "https://3dino.ma/blog/categorie/guides", "https://3dino.ma/en/blog/category/guides",
  ]));
});

test("a product without English content has no EN URL", () => {
  expect(urls).toContain("https://3dino.ma/imprimantes-3d/fr-only");
  expect(urls).not.toContain("https://3dino.ma/en/3d-printers/fr-only");
});

test("noindex pages (thank-you, styleguide, reviews while empty) are not listed", () => {
  expect(urls.some((u) => u.includes("/merci") || u.includes("styleguide") || u.includes("/avis"))).toBe(false);
});

test("blog post alternates point to the translated slug", () => {
  const fr = entries.find((e) => e.url === "https://3dino.ma/blog/guide");
  expect(fr?.alternates?.languages?.en).toBe("https://3dino.ma/en/blog/guide-en");
});
