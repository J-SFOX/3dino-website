import { internalMutation } from "./_generated/server";

/**
 * Starter catalog from the team's first-order sheet (prices = landed cost × 1.30, in MAD).
 * Descriptions/specs are placeholders: edit everything later from /admin.
 * Run once:  npx convex run seed:products
 */
const TODO = "À compléter";

const catalog = [
  { slug: "bambu-lab-p2s-combo", brand: "Bambu Lab", name: "P2S", version: "Combo", priceMad: 12425, stockQty: 1, level: "intermediate", multicolor: true, buildSize: "medium" },
  { slug: "bambu-lab-a1", brand: "Bambu Lab", name: "A1", version: "Standalone", priceMad: 4930, stockQty: 2, level: "beginner", multicolor: false, buildSize: "medium" },
  { slug: "bambu-lab-a1-combo", brand: "Bambu Lab", name: "A1", version: "Combo", priceMad: 6470, stockQty: 0, level: "beginner", multicolor: true, buildSize: "medium" },
  { slug: "bambu-lab-a2l", brand: "Bambu Lab", name: "A2L", version: "Standalone", priceMad: 6610, stockQty: 0, level: "intermediate", multicolor: false, buildSize: "large" },
  { slug: "bambu-lab-a2l-combo", brand: "Bambu Lab", name: "A2L", version: "Combo", priceMad: 8160, stockQty: 0, level: "intermediate", multicolor: true, buildSize: "large" },
  { slug: "creality-k2-combo", brand: "Creality", name: "K2", version: "Combo", priceMad: 9620, stockQty: 0, level: "intermediate", multicolor: true, buildSize: "large" },
  { slug: "creality-k2-pro-combo", brand: "Creality", name: "K2 Pro", version: "Combo", priceMad: 12850, stockQty: 0, level: "pro", multicolor: true, buildSize: "large" },
] as const;

export const products = internalMutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    for (const [i, p] of catalog.entries()) {
      const exists = await ctx.db
        .query("products")
        .withIndex("by_slug", (q) => q.eq("slug", p.slug))
        .unique();
      if (exists) continue;
      await ctx.db.insert("products", {
        ...p,
        preorderEnabled: true,
        visible: true,
        sortOrder: (i + 1) * 10,
        shortDescription: `${p.brand} ${p.name} ${p.version} : ${TODO}`,
        description: TODO,
        highlights: [],
        specs: [],
        imageIds: [],
      });
      inserted++;
    }
    return { inserted };
  },
});
