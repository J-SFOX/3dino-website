/** Site settings (single row): WhatsApp number, contact details, delivery promises. */
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { requireAdmin } from "./lib";

export type SiteSettings = Omit<Doc<"siteSettings">, "_id" | "_creationTime">;

/** Used until the admin saves settings for the first time. */
export const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: "",
  city: "Casablanca",
  deliveryInStock: "24–48h",
  deliveryPreorder: "7–14 jours",
  email: "contact@3dino.ma",
  instagram: "https://instagram.com/3dino.ma",
};

export const get = query({
  args: {},
  handler: async (ctx): Promise<SiteSettings> => {
    const row = await ctx.db.query("siteSettings").first();
    if (!row) return DEFAULT_SETTINGS;
    const { _id, _creationTime, ...settings } = row;
    void _id;
    void _creationTime;
    return settings;
  },
});

export const adminSave = mutation({
  args: {
    token: v.string(),
    settings: v.object({
      whatsappNumber: v.string(),
      phone: v.optional(v.string()),
      email: v.optional(v.string()),
      city: v.string(),
      deliveryInStock: v.string(),
      deliveryPreorder: v.string(),
      instagram: v.optional(v.string()),
      tiktok: v.optional(v.string()),
      facebook: v.optional(v.string()),
      openingHours: v.optional(v.string()),
    }),
  },
  handler: async (ctx, { token, settings }) => {
    await requireAdmin(ctx, token);
    const data = { ...settings, whatsappNumber: settings.whatsappNumber.replace(/\D/g, "") };
    const row = await ctx.db.query("siteSettings").first();
    if (row) await ctx.db.patch(row._id, data);
    else await ctx.db.insert("siteSettings", data);
  },
});
