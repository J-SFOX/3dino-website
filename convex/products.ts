/** Catalog. Public queries return one language (`locale`); a product without that language is hidden. */
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin, toPublicProduct } from "./lib";
import { audience, locale, localizedProduct } from "./schema";

/** Slugs reserved for brand landing pages under /imprimantes-3d/<slug>. */
export const RESERVED_SLUGS = ["bambu-lab", "creality", "marque", "comparer"];

// ---------- Public ----------

export const list = query({
  args: { locale },
  handler: async (ctx, { locale }) => {
    const products = await ctx.db.query("products").withIndex("by_sortOrder").collect();
    const out = await Promise.all(products.filter((p) => p.visible).map((p) => toPublicProduct(ctx, p, locale)));
    return out.filter((p) => p !== null);
  },
});

export const getBySlug = query({
  args: { slug: v.string(), locale },
  handler: async (ctx, { slug, locale }) => {
    const p = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!p || !p.visible) return null;
    return toPublicProduct(ctx, p, locale);
  },
});

/** Slugs + languages + last change, for the sitemap. */
export const sitemapEntries = query({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").collect();
    return products
      .filter((p) => p.visible)
      .map((p) => ({ slug: p.slug, hasEnglish: Boolean(p.i18n.en), updatedAt: p._creationTime }));
  },
});

// ---------- Admin ----------

const productFields = {
  slug: v.string(),
  brand: v.string(),
  name: v.string(),
  version: v.string(),
  category: v.union(v.literal("printer"), v.literal("filament"), v.literal("accessory")),
  priceMad: v.number(),
  compareAtPriceMad: v.optional(v.number()),
  stockQty: v.number(),
  preorderEnabled: v.boolean(),
  restockEta: v.optional(v.string()),
  visible: v.boolean(),
  featured: v.boolean(),
  sortOrder: v.number(),
  imageIds: v.array(v.id("_storage")),
  videoUrl: v.optional(v.string()),
  level: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("pro")),
  audiences: v.array(audience),
  multicolor: v.boolean(),
  buildSize: v.union(v.literal("small"), v.literal("medium"), v.literal("large")),
  i18n: v.object({ fr: localizedProduct, en: v.optional(localizedProduct) }),
};

export const adminList = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const products = await ctx.db.query("products").withIndex("by_sortOrder").collect();
    return Promise.all(
      products.map(async (p) => ({
        ...p,
        imageUrls: await Promise.all(p.imageIds.map(async (id) => ({ id, url: await ctx.storage.getUrl(id) }))),
      })),
    );
  },
});

export const adminSave = mutation({
  args: { token: v.string(), id: v.optional(v.id("products")), product: v.object(productFields) },
  handler: async (ctx, { token, id, product }) => {
    await requireAdmin(ctx, token);
    const slug = product.slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new ConvexError("Le slug doit contenir uniquement a-z, 0-9 et des tirets.");
    if (RESERVED_SLUGS.includes(slug)) throw new ConvexError(`Le slug « ${slug} » est réservé aux pages marques.`);
    if (product.priceMad < 0 || product.stockQty < 0) throw new ConvexError("Prix et stock doivent être positifs.");
    const sameSlug = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (sameSlug && sameSlug._id !== id) throw new ConvexError("Un autre produit utilise déjà ce slug.");
    const data = { ...product, slug, stockQty: Math.floor(product.stockQty) };
    if (id) {
      const before = await ctx.db.get(id);
      for (const img of before?.imageIds ?? []) if (!data.imageIds.includes(img)) await ctx.storage.delete(img);
      await ctx.db.patch(id, data);
      return id;
    }
    return ctx.db.insert("products", data);
  },
});

/** Quick stock change from the product list (+1 / −1 / set). */
export const adminSetStock = mutation({
  args: { token: v.string(), id: v.id("products"), stockQty: v.number() },
  handler: async (ctx, { token, id, stockQty }) => {
    await requireAdmin(ctx, token);
    await ctx.db.patch(id, { stockQty: Math.max(0, Math.floor(stockQty)) });
  },
});

export const adminDelete = mutation({
  args: { token: v.string(), id: v.id("products") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    const product = await ctx.db.get(id);
    if (!product) return;
    const hasOrders = await ctx.db
      .query("orders")
      .filter((q) => q.eq(q.field("productId"), id))
      .first();
    if (hasOrders) throw new ConvexError("Ce produit a des commandes : masquez-le au lieu de le supprimer.");
    for (const imageId of product.imageIds) await ctx.storage.delete(imageId);
    await ctx.db.delete(id);
  },
});
