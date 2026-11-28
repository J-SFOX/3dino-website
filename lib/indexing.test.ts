import { expect, test } from "vitest";
import { isIndexable } from "./indexing";

test("only the production deployment on the real domain is indexable", () => {
  expect(isIndexable({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://3dino.ma" })).toBe(true);
  expect(isIndexable({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://3dino-website.vercel.app" })).toBe(false);
  expect(isIndexable({ VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "https://3dino.ma" })).toBe(false);
  expect(isIndexable({ NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(false);
  expect(isIndexable({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(false);
});
