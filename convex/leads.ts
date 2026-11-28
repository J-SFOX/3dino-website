/** Leads: quote requests (pros, schools), contact messages and "order by email" requests. */
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { clean, normalizeEmail, normalizeMoroccanPhone, requireAdmin } from "./lib";
import { attributionValidator, audience, leadStatus, leadType, locale } from "./schema";

export const create = mutation({
  args: {
    type: leadType,
    name: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    company: v.optional(v.string()),
    city: v.optional(v.string()),
    segment: v.optional(audience),
    productId: v.optional(v.id("products")),
    quantity: v.optional(v.number()),
    message: v.string(),
    locale,
    attribution: v.optional(attributionValidator),
    website: v.optional(v.string()), // honeypot
  },
  handler: async (ctx, args) => {
    const name = clean(args.name, 120);
    if (!name || name.length < 2) throw new ConvexError("Merci d'indiquer votre nom.");
    const phone = args.phone ? normalizeMoroccanPhone(args.phone) : null;
    const email = normalizeEmail(args.email);
    if (!phone && !email) throw new ConvexError("Indiquez un téléphone ou un e-mail valide pour qu'on vous réponde.");
    const message = clean(args.message, 3000) ?? "";
    if (args.website) return { id: null };

    const product = args.productId ? await ctx.db.get(args.productId) : null;
    const quantity = args.quantity && args.quantity > 0 ? Math.min(Math.round(args.quantity), 10_000) : undefined;
    const id = await ctx.db.insert("leads", {
      type: args.type,
      name,
      phone: phone ?? undefined,
      email: email ?? undefined,
      company: clean(args.company, 160),
      city: clean(args.city, 80),
      segment: args.segment,
      productId: product?._id,
      productName: product ? `${product.brand} ${product.name} ${product.version}` : undefined,
      quantity,
      message,
      locale: args.locale,
      attribution: args.attribution,
      status: "new",
      statusUpdatedAt: Date.now(),
    });
    return { id };
  },
});

export const adminList = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return ctx.db.query("leads").order("desc").take(500);
  },
});

export const adminUpdate = mutation({
  args: { token: v.string(), id: v.id("leads"), status: v.optional(leadStatus), adminNote: v.optional(v.string()) },
  handler: async (ctx, { token, id, status, adminNote }) => {
    await requireAdmin(ctx, token);
    const lead = await ctx.db.get(id);
    if (!lead) throw new ConvexError("Demande introuvable.");
    await ctx.db.patch(id, {
      ...(adminNote !== undefined ? { adminNote } : {}),
      ...(status && status !== lead.status ? { status, statusUpdatedAt: Date.now() } : {}),
    });
  },
});
