import { expect, test } from "vitest";
import { isIndexable } from "./indexing";

test("only the production deployment on the real domain is indexable", () => {
  expect(isIndexable({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://3dino.ma" })).toBe(true);
  expect(isIndexable({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://3dino-website.vercel.app" })).toBe(false);
  expect(isIndexable({ VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "https://3dino.ma" })).toBe(false);
  expect(isIndexable({ NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(false);
  expect(isIndexable({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(false);
});

test("site URL falls back to Vercel's production URL, which stays noindex", async () => {
  const { resolveSiteUrl } = await import("./indexing");
  expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://3dino.ma/" })).toBe("https://3dino.ma");
  expect(resolveSiteUrl({ NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "3dino-website.vercel.app" })).toBe("https://3dino-website.vercel.app");
  expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  expect(isIndexable({ VERCEL_ENV: "production", NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "3dino-website.vercel.app" })).toBe(false);
});

test("self-hosted (Coolify) temporary domains are never indexed; the real domain is", () => {
  for (const site of ["https://abc.1-2-3-4.sslip.io", "https://x.nip.io", "https://app.traefik.me", "http://3dino.ma"]) {
    expect(isIndexable({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: site }), site).toBe(false);
  }
  expect(isIndexable({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://3dino.ma" })).toBe(true);
});
