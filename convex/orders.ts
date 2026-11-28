import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { availabilityOf, normalizeMoroccanPhone, requireAdmin } from "./lib";
import { orderSource, orderStatus } from "./schema";

async function nextOrderNumber(ctx: MutationCtx) {
  const counter = await ctx.db
    .query("counters")
    .withIndex("by_name", (q) => q.eq("name", "order"))
    .unique();
  const value = (counter?.value ?? 1000) + 1;
  if (counter) await ctx.db.patch(counter._id, { value });
  else await ctx.db.insert("counters", { name: "order", value });
  return `3D-${value}`;
}

// ---------- Public ----------

export const create = mutation({
  args: {
    productId: v.id("products"),
    fullName: v.string(),
    phone: v.string(),
    city: v.string(),
    address: v.string(),
    preferredDay: v.optional(v.string()),
    note: v.optional(v.string()),
    source: orderSource,
    quizSummary: v.optional(v.string()),
    website: v.optional(v.string()), // honeypot: real users leave it empty
  },
  handler: async (ctx, args) => {
    const fullName = args.fullName.trim();
    const city = args.city.trim();
    const address = args.address.trim();
    if (fullName.length < 3) throw new ConvexError("Merci d'indiquer votre nom complet.");
    if (city.length < 2) throw new ConvexError("Merci d'indiquer votre ville.");
    if (address.length < 4) throw new ConvexError("Merci d'indiquer votre adresse ou quartier.");
    const phone = normalizeMoroccanPhone(args.phone);
    if (!phone) throw new ConvexError("Numéro invalide. Exemple : 06 12 34 56 78");

    const product = await ctx.db.get(args.productId);
    if (!product || !product.visible) throw new ConvexError("Ce produit n'est plus disponible.");
    const availability = availabilityOf(product);
    if (availability === "unavailable") {
      throw new ConvexError("Ce produit n'est pas disponible pour le moment. Contactez-nous sur WhatsApp.");
    }

    // Bots fill the hidden field: pretend success, store nothing.
    if (args.website) return { orderNumber: "3D-0000", fulfillment: "stock" as const };

    // Same phone + same product still open in the last 24h → reuse it (double clicks, impatient re-orders).
    const since = Date.now() - 24 * 60 * 60 * 1000;
    const recent = await ctx.db
      .query("orders")
      .withIndex("by_phone", (q) => q.eq("phone", phone))
      .order("desc")
      .take(10);
    const duplicate = recent.find(
      (o) =>
        o.productId === product._id &&
        o._creationTime > since &&
        (o.status === "new" || o.status === "confirmed"),
    );
    if (duplicate) return { orderNumber: duplicate.orderNumber, fulfillment: duplicate.fulfillment };

    const fulfillment = availability === "in_stock" ? ("stock" as const) : ("preorder" as const);
    const orderNumber = await nextOrderNumber(ctx);
    await ctx.db.insert("orders", {
      orderNumber,
      productId: product._id,
      productName: `${product.brand} ${product.name} ${product.version}`.trim(),
      priceMad: product.priceMad,
      fulfillment,
      depositRequired: fulfillment === "preorder",
      fullName,
      phone,
      city,
      address,
      preferredDay: args.preferredDay?.trim() || undefined,
      note: args.note?.trim() || undefined,
      source: args.source,
      quizSummary: args.quizSummary,
      status: "new",
      statusUpdatedAt: Date.now(),
    });
    return { orderNumber, fulfillment };
  },
});

/** Minimal info for the thank-you page (no personal data exposed). */
export const getPublicSummary = query({
  args: { orderNumber: v.string() },
  handler: async (ctx, { orderNumber }) => {
    const o = await ctx.db
      .query("orders")
      .withIndex("by_orderNumber", (q) => q.eq("orderNumber", orderNumber))
      .unique();
    if (!o) return null;
    return {
      orderNumber: o.orderNumber,
      productName: o.productName,
      priceMad: o.priceMad,
      fulfillment: o.fulfillment,
      depositRequired: o.depositRequired,
    };
  },
});

// ---------- Admin ----------

export const adminList = query({
  args: { password: v.string(), status: v.optional(orderStatus) },
  handler: async (ctx, { password, status }) => {
    requireAdmin(password);
    if (status) {
      return ctx.db
        .query("orders")
        .withIndex("by_status", (q) => q.eq("status", status))
        .order("desc")
        .take(500);
    }
    return ctx.db.query("orders").order("desc").take(500);
  },
});

export const adminStats = query({
  args: { password: v.string() },
  handler: async (ctx, { password }) => {
    requireAdmin(password);
    const orders = await ctx.db.query("orders").collect();
    const counts: Record<string, number> = {};
    let deliveredRevenue = 0;
    for (const o of orders) {
      counts[o.status] = (counts[o.status] ?? 0) + 1;
      if (o.status === "delivered") deliveredRevenue += o.priceMad;
    }
    const delivered = counts.delivered ?? 0;
    const closed = delivered + (counts.refused ?? 0);
    return {
      total: orders.length,
      counts,
      deliveredRevenue,
      deliveryRate: closed ? delivered / closed : null,
    };
  },
});

export const adminUpdate = mutation({
  args: {
    password: v.string(),
    id: v.id("orders"),
    status: v.optional(orderStatus),
    adminNote: v.optional(v.string()),
    refusalReason: v.optional(v.string()),
  },
  handler: async (ctx, { password, id, status, adminNote, refusalReason }) => {
    requireAdmin(password);
    const order = await ctx.db.get(id);
    if (!order) throw new ConvexError("Commande introuvable.");
    const patch: Record<string, unknown> = {};
    if (adminNote !== undefined) patch.adminNote = adminNote;
    if (refusalReason !== undefined) patch.refusalReason = refusalReason;
    if (status && status !== order.status) {
      patch.status = status;
      patch.statusUpdatedAt = Date.now();
      // Stock leaves the shelf when an in-stock order is delivered; it comes back if that is undone.
      if (order.fulfillment === "stock") {
        const product = await ctx.db.get(order.productId);
        if (product) {
          if (status === "delivered") {
            await ctx.db.patch(product._id, { stockQty: Math.max(0, product.stockQty - 1) });
          } else if (order.status === "delivered") {
            await ctx.db.patch(product._id, { stockQty: product.stockQty + 1 });
          }
        }
      }
    }
    await ctx.db.patch(id, patch);
  },
});
