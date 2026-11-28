/** COD orders: public creation from the site, and admin follow-up (status, notes, CSV export). */
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { availabilityOf, clean, normalizeEmail, normalizeMoroccanPhone, requireAdmin } from "./lib";
import { attributionValidator, locale, orderSource, orderStatus } from "./schema";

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
    email: v.optional(v.string()),
    city: v.string(),
    address: v.string(),
    preferredDay: v.optional(v.string()),
    note: v.optional(v.string()),
    source: orderSource,
    quizSummary: v.optional(v.string()),
    locale,
    attribution: v.optional(attributionValidator),
    website: v.optional(v.string()), // honeypot: humans never see or fill it
  },
  handler: async (ctx, args) => {
    const fullName = clean(args.fullName, 120);
    const city = clean(args.city, 80);
    const address = clean(args.address, 300);
    if (!fullName || fullName.length < 3) throw new ConvexError("Merci d'indiquer votre nom complet.");
    if (!city || city.length < 2) throw new ConvexError("Merci d'indiquer votre ville.");
    if (!address || address.length < 4) throw new ConvexError("Merci d'indiquer votre adresse ou quartier.");
    const phone = normalizeMoroccanPhone(args.phone);
    if (!phone) throw new ConvexError("Numéro invalide. Exemple : 06 12 34 56 78");
    const email = args.email?.trim() ? normalizeEmail(args.email) : null;
    if (args.email?.trim() && !email) throw new ConvexError("Adresse e-mail invalide.");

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
      (o) => o.productId === product._id && o._creationTime > since && (o.status === "new" || o.status === "confirmed"),
    );
    if (duplicate) return { orderNumber: duplicate.orderNumber, fulfillment: duplicate.fulfillment };

    const fulfillment = availability === "in_stock" ? ("stock" as const) : ("preorder" as const);
    const orderNumber = await nextOrderNumber(ctx);
    await ctx.db.insert("orders", {
      orderNumber,
      productId: product._id,
      productName: `${product.brand} ${product.name} ${product.version}`.trim(),
      productSlug: product.slug,
      priceMad: product.priceMad,
      fulfillment,
      depositRequired: fulfillment === "preorder",
      fullName,
      phone,
      email: email ?? undefined,
      city,
      address,
      preferredDay: clean(args.preferredDay, 80),
      note: clean(args.note, 1000),
      source: args.source,
      quizSummary: clean(args.quizSummary, 500),
      locale: args.locale,
      attribution: args.attribution,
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
      productSlug: o.productSlug,
      priceMad: o.priceMad,
      fulfillment: o.fulfillment,
      depositRequired: o.depositRequired,
    };
  },
});

// ---------- Admin ----------

export const adminList = query({
  args: { token: v.string(), status: v.optional(orderStatus) },
  handler: async (ctx, { token, status }) => {
    await requireAdmin(ctx, token);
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

export const adminUpdate = mutation({
  args: {
    token: v.string(),
    id: v.id("orders"),
    status: v.optional(orderStatus),
    adminNote: v.optional(v.string()),
    refusalReason: v.optional(v.string()),
  },
  handler: async (ctx, { token, id, status, adminNote, refusalReason }) => {
    await requireAdmin(ctx, token);
    const order = await ctx.db.get(id);
    if (!order) throw new ConvexError("Commande introuvable.");
    const patch: Partial<Doc<"orders">> = {};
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

const CSV_COLUMNS = [
  "orderNumber", "createdAt", "status", "productName", "priceMad", "fulfillment", "fullName", "phone", "email", "city",
  "address", "source", "locale", "utmSource", "utmMedium", "utmCampaign", "utmContent", "utmTerm", "gclid", "fbclid",
  "landingPage", "referrer", "refusalReason", "adminNote",
] as const;

function csvCell(value: unknown) {
  let s = value === undefined || value === null ? "" : String(value);
  // Spreadsheet formula injection: a leading = + - @ would run as a formula in Excel/Sheets.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Orders as CSV (UTF-8), ready to merge with a Google Sheet / ad exports later. */
export const adminExportCsv = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const orders = await ctx.db.query("orders").order("desc").take(5000);
    const rows = orders.map((o) => {
      const flat: Record<string, unknown> = {
        ...o,
        ...o.attribution,
        createdAt: new Date(o._creationTime).toISOString(),
      };
      return CSV_COLUMNS.map((c) => csvCell(flat[c])).join(",");
    });
    return [CSV_COLUMNS.join(","), ...rows].join("\n") + "\n";
  },
});
