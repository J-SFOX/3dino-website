import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/imprimantes-3d", "/imprimantes-3d/bambu-lab-a1", "/imprimantes-3d/bambu-lab", "/imprimantes-3d/creality",
  "/debuter-impression-3d", "/professionnels", "/quelle-imprimante-3d-choisir", "/avis", "/faq", "/livraison-garantie",
  "/a-propos", "/contact", "/mentions-legales", "/cgv", "/confidentialite", "/blog",
  "/blog/comment-choisir-sa-premiere-imprimante-3d-au-maroc", "/blog/categorie/guides", "/blog/tag/debutant",
  "/en", "/en/3d-printers", "/en/3d-printers/bambu-lab-a1", "/en/3d-printers/creality", "/en/beginners", "/en/business",
  "/en/which-3d-printer", "/en/reviews", "/en/faq", "/en/delivery-warranty", "/en/about", "/en/contact", "/en/legal-notice",
  "/en/terms", "/en/privacy", "/en/blog", "/en/blog/how-to-choose-your-first-3d-printer-in-morocco", "/en/blog/category/guides",
];

for (const path of PAGES) {
  test(`${path} renders with one h1, a title, a canonical and no horizontal scroll`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });
}

test("unknown URL returns a localized 404", async ({ page }) => {
  const res = await page.goto("/en/this-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("EN page links to its FR version with hreflang", async ({ page }) => {
  await page.goto("/en/3d-printers/bambu-lab-a1");
  await expect(page.locator('link[rel="alternate"][hreflang="fr-MA"]')).toHaveAttribute("href", /\/imprimantes-3d\/bambu-lab-a1$/);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
});

test("blog post declares its translation with the other slug", async ({ page }) => {
  await page.goto("/blog/comment-choisir-sa-premiere-imprimante-3d-au-maroc");
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", /\/en\/blog\/how-to-choose-your-first-3d-printer-in-morocco$/);
});
