import { expect, test, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://3dino.ma");
const { absoluteUrl, buildMetadata } = await import("./seo");

test("FR page: canonical without prefix, EN alternate with translated slug, x-default = FR", () => {
  const m = buildMetadata({ locale: "fr", href: "/imprimantes-3d", title: "T", description: "D" });
  expect(m.alternates?.canonical).toBe("https://3dino.ma/imprimantes-3d");
  expect(m.alternates?.languages).toEqual({
    "fr-MA": "https://3dino.ma/imprimantes-3d",
    en: "https://3dino.ma/en/3d-printers",
    "x-default": "https://3dino.ma/imprimantes-3d",
  });
});

test("EN product page canonical uses /en and the dynamic slug", () => {
  const m = buildMetadata({ locale: "en", href: { pathname: "/imprimantes-3d/[slug]", params: { slug: "bambu-lab-a1" } }, title: "T", description: "D" });
  expect(m.alternates?.canonical).toBe("https://3dino.ma/en/3d-printers/bambu-lab-a1");
  expect(m.openGraph).toMatchObject({ url: "https://3dino.ma/en/3d-printers/bambu-lab-a1", locale: "en_US", siteName: "3dino" });
});

test("only existing languages are listed (FR-only content → no EN alternate)", () => {
  const m = buildMetadata({ locale: "fr", href: "/", title: "T", description: "D", locales: ["fr"] });
  expect(m.alternates?.languages).toEqual({ "fr-MA": "https://3dino.ma/", "x-default": "https://3dino.ma/" });
});

test("explicit per-locale URLs (blog posts with different slugs) are used as given", () => {
  const m = buildMetadata({ locale: "en", href: "/blog", title: "T", description: "D", alternateUrls: { fr: "/blog/choisir-imprimante", en: "/en/blog/choose-printer" } });
  expect(m.alternates?.canonical).toBe("https://3dino.ma/en/blog/choose-printer");
  expect(m.alternates?.languages).toMatchObject({ "fr-MA": "https://3dino.ma/blog/choisir-imprimante", "x-default": "https://3dino.ma/blog/choisir-imprimante" });
});

test("noindex pages get robots index:false", () => {
  expect(buildMetadata({ locale: "fr", href: "/", title: "T", description: "D", noindex: true }).robots).toMatchObject({ index: false });
});

test("absoluteUrl joins site URL and path", () => {
  expect(absoluteUrl("/en")).toBe("https://3dino.ma/en");
});
