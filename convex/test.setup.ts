/// <reference types="vite/client" />
// Shared helpers for convex-test. Not a Convex function module (no exports Convex would register).
import { convexTest } from "convex-test";
import schema from "./schema";
import type { Doc } from "./_generated/dataModel";

export const modules = import.meta.glob(["./**/*.ts", "./**/*.js", "!./**/*.test.ts", "!./test.setup.ts", "!./**/*.d.ts"]);

export function newTest() {
  return convexTest(schema, modules);
}

export function productData(overrides: Partial<Doc<"products">> = {}) {
  const loc = {
    shortDescription: "Imprimante test",
    description: "Description",
    highlights: [],
    bestFor: [],
    inTheBox: [],
    specs: [],
    faqs: [],
  };
  return {
    slug: "bambu-lab-a1",
    brand: "Bambu Lab",
    name: "A1",
    version: "Standalone",
    category: "printer" as const,
    priceMad: 4930,
    stockQty: 2,
    preorderEnabled: true,
    visible: true,
    featured: true,
    sortOrder: 10,
    imageIds: [],
    level: "beginner" as const,
    audiences: ["beginner" as const],
    multicolor: false,
    buildSize: "medium" as const,
    i18n: { fr: loc, en: { ...loc, shortDescription: "Test printer" } },
    ...overrides,
  };
}
