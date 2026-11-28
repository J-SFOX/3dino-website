import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin, toPublicProduct } from "./lib";

// ---------- Public ----------

export const list = query({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").withIndex("by_sortOrder").collect();
    return Promise.all(products.filter((p) => p.visible).map((p) => toPublicProduct(ctx, p)));
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const p = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!p || !p.visible) return null;
    return toPublicProduct(ctx, p);
  },
});

// ---------- Admin ----------

const productFields = {
  slug: v.string(),
  name: v.string(),
  brand: v.string(),
  version: v.string(),
  priceMad: v.number(),
  compareAtPriceMad: v.optional(v.number()),
  stockQty: v.number(),
  preorderEnabled: v.boolean(),
  visible: v.boolean(),
  sortOrder: v.number(),
  shortDescription: v.string(),
  description: v.string(),
  highlights: v.array(v.string()),
  specs: v.array(v.object({ label: v.string(), value: v.string() })),
  imageIds: v.array(v.id("_storage")),
  videoUrl: v.optional(v.string()),
  level: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("pro")),
  multicolor: v.boolean(),
  buildSize: v.union(v.literal("small"), v.literal("medium"), v.literal("large")),
};

export const adminList = query({
  args: { password: v.string() },
  handler: async (ctx, { password }) => {
    requireAdmin(password);
    const products = await ctx.db.query("products").withIndex("by_sortOrder").collect();
    return Promise.all(products.map((p) => toPublicProduct(ctx, p)));
  },
});

export const adminSave = mutation({
  args: {
    password: v.string(),
    id: v.optional(v.id("products")),
    product: v.object(productFields),
  },
  handler: async (ctx, { password, id, product }) => {
    requireAdmin(password);
    const slug = product.slug.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new ConvexError("Le slug doit contenir uniquement a-z, 0-9 et des tirets.");
    }
    const sameSlug = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (sameSlug && sameSlug._id !== id) {
      throw new ConvexError("Un autre produit utilise déjà ce slug.");
    }
    const data = { ...product, slug };
    if (id) {
      await ctx.db.patch(id, data);
      return id;
    }
    return ctx.db.insert("products", data);
  },
});

export const adminDelete = mutation({
  args: { password: v.string(), id: v.id("products") },
  handler: async (ctx, { password, id }) => {
    requireAdmin(password);
    const product = await ctx.db.get(id);
    if (!product) return;
    const hasOrders = await ctx.db
      .query("orders")
      .filter((q) => q.eq(q.field("productId"), id))
      .first();
    if (hasOrders) {
      throw new ConvexError("Ce produit a des commandes : masquez-le au lieu de le supprimer.");
    }
    for (const imageId of product.imageIds) await ctx.storage.delete(imageId);
    await ctx.db.delete(id);
  },
});

export const adminGenerateUploadUrl = mutation({
  args: { password: v.string() },
  handler: async (ctx, { password }) => {
    requireAdmin(password);
    return ctx.storage.generateUploadUrl();
  },
});
