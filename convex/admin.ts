/** Admin dashboard helpers: key numbers and file uploads. */
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib";

/** Orders by status, delivered revenue, delivery rate (delivered ÷ (delivered + refused)), open leads. */
export const stats = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const orders = await ctx.db.query("orders").collect();
    const counts: Record<string, number> = {};
    let deliveredRevenue = 0;
    for (const o of orders) {
      counts[o.status] = (counts[o.status] ?? 0) + 1;
      if (o.status === "delivered") deliveredRevenue += o.priceMad;
    }
    const delivered = counts.delivered ?? 0;
    const closed = delivered + (counts.refused ?? 0);
    const newLeads = (await ctx.db.query("leads").withIndex("by_status", (q) => q.eq("status", "new")).collect()).length;
    return { total: orders.length, counts, deliveredRevenue, deliveryRate: closed ? delivered / closed : null, newLeads };
  },
});

/** Short-lived URL the admin uploads an image to (product photos, review screenshots, blog covers). */
export const generateUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return ctx.storage.generateUploadUrl();
  },
});
