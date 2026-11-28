import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const orderStatus = v.union(
  v.literal("new"),
  v.literal("confirmed"),
  v.literal("out_for_delivery"),
  v.literal("delivered"),
  v.literal("refused"),
  v.literal("cancelled"),
);

export const orderSource = v.union(
  v.literal("product_page"),
  v.literal("quiz"),
  v.literal("whatsapp"),
  v.literal("referral"),
  v.literal("other"),
);

export default defineSchema({
  products: defineTable({
    slug: v.string(),
    name: v.string(),
    brand: v.string(),
    version: v.string(), // "Combo", "Standalone"...
    priceMad: v.number(),
    compareAtPriceMad: v.optional(v.number()),
    stockQty: v.number(), // units available in Casablanca
    preorderEnabled: v.boolean(), // can be ordered when stockQty = 0
    visible: v.boolean(),
    sortOrder: v.number(),
    shortDescription: v.string(),
    description: v.string(),
    highlights: v.array(v.string()),
    specs: v.array(v.object({ label: v.string(), value: v.string() })),
    imageIds: v.array(v.id("_storage")),
    videoUrl: v.optional(v.string()),
    // Used by the quiz to recommend a machine
    level: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("pro")),
    multicolor: v.boolean(),
    buildSize: v.union(v.literal("small"), v.literal("medium"), v.literal("large")),
  })
    .index("by_slug", ["slug"])
    .index("by_sortOrder", ["sortOrder"]),

  orders: defineTable({
    orderNumber: v.string(),
    productId: v.id("products"),
    productName: v.string(), // snapshot at order time
    priceMad: v.number(), // snapshot at order time
    fulfillment: v.union(v.literal("stock"), v.literal("preorder")),
    depositRequired: v.boolean(),
    fullName: v.string(),
    phone: v.string(), // normalized +212XXXXXXXXX
    city: v.string(),
    address: v.string(),
    preferredDay: v.optional(v.string()),
    note: v.optional(v.string()),
    source: orderSource,
    quizSummary: v.optional(v.string()),
    status: orderStatus,
    adminNote: v.optional(v.string()),
    refusalReason: v.optional(v.string()),
    statusUpdatedAt: v.number(),
  })
    .index("by_orderNumber", ["orderNumber"])
    .index("by_status", ["status"])
    .index("by_phone", ["phone"]),

  counters: defineTable({
    name: v.string(),
    value: v.number(),
  }).index("by_name", ["name"]),
});
