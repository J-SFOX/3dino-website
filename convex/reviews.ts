/** Customer reviews. Only real reviews, added from /admin. The public site shows published ones only. */
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { requireAdmin } from "./lib";
import { audience, locale } from "./schema";

async function withMedia(ctx: QueryCtx, r: Doc<"reviews">) {
  const mediaUrls = (await Promise.all(r.mediaIds.map((id) => ctx.storage.getUrl(id)))).filter((u): u is string => !!u);
  return { ...r, mediaUrls };
}

/** Published reviews, newest first. Optional filters: product, segment. Reviews in any language are shown. */
export const listPublished = query({
  args: { productId: v.optional(v.id("products")), segment: v.optional(audience), limit: v.optional(v.number()) },
  handler: async (ctx, { productId, segment, limit }) => {
    const base = productId
      ? ctx.db.query("reviews").withIndex("by_product", (q) => q.eq("productId", productId).eq("published", true))
      : ctx.db.query("reviews").withIndex("by_published", (q) => q.eq("published", true));
    let rows = await base.order("desc").take(200);
    if (segment) rows = rows.filter((r) => r.segment === segment);
    rows.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewDate - a.reviewDate);
    return Promise.all(rows.slice(0, limit ?? 24).map((r) => withMedia(ctx, r)));
  },
});

/** Count + average rating of published reviews (used for the trust bar and Product schema). */
export const summary = query({
  args: { productId: v.optional(v.id("products")) },
  handler: async (ctx, { productId }) => {
    const rows = productId
      ? await ctx.db.query("reviews").withIndex("by_product", (q) => q.eq("productId", productId).eq("published", true)).collect()
      : await ctx.db.query("reviews").withIndex("by_published", (q) => q.eq("published", true)).collect();
    if (rows.length === 0) return { count: 0, average: 0 };
    const average = rows.reduce((s, r) => s + r.rating, 0) / rows.length;
    return { count: rows.length, average: Math.round(average * 10) / 10 };
  },
});

// ---------- Admin ----------

const reviewFields = {
  authorName: v.string(),
  city: v.optional(v.string()),
  rating: v.number(),
  text: v.string(),
  locale,
  productId: v.optional(v.id("products")),
  segment: v.optional(audience),
  mediaIds: v.array(v.id("_storage")),
  source: v.union(v.literal("whatsapp"), v.literal("google"), v.literal("instagram"), v.literal("facebook"), v.literal("direct")),
  published: v.boolean(),
  featured: v.boolean(),
  reviewDate: v.number(),
};

export const adminList = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const rows = await ctx.db.query("reviews").order("desc").take(500);
    return Promise.all(rows.map((r) => withMedia(ctx, r)));
  },
});

export const adminSave = mutation({
  args: { token: v.string(), id: v.optional(v.id("reviews")), review: v.object(reviewFields) },
  handler: async (ctx, { token, id, review }) => {
    await requireAdmin(ctx, token);
    if (review.rating < 1 || review.rating > 5) throw new ConvexError("La note doit être entre 1 et 5.");
    if (!review.authorName.trim()) throw new ConvexError("Le nom du client est obligatoire.");
    if (!review.text.trim() && review.mediaIds.length === 0) throw new ConvexError("Ajoutez un texte ou une capture.");
    const data = { ...review, rating: Math.round(review.rating) };
    if (id) {
      const before = await ctx.db.get(id);
      // Delete screenshots that were removed from the review.
      for (const m of before?.mediaIds ?? []) if (!data.mediaIds.includes(m)) await ctx.storage.delete(m);
      await ctx.db.patch(id, data);
      return id;
    }
    return ctx.db.insert("reviews", data);
  },
});

export const adminDelete = mutation({
  args: { token: v.string(), id: v.id("reviews") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    const r = await ctx.db.get(id);
    if (!r) return;
    for (const m of r.mediaIds) await ctx.storage.delete(m);
    await ctx.db.delete(id);
  },
});
