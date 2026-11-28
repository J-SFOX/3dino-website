/**
 * 3dino data model.
 * Conventions:
 * - Money is in MAD (whole dirhams). Dates are epoch milliseconds.
 * - Translatable content lives in `i18n.fr` (required, main market) and `i18n.en` (optional).
 *   Arabic is added later as `i18n.ar`.
 * - Every order and lead stores `attribution` (UTM / click IDs / landing page) so the customer
 *   journey can be merged later with exported CSV/Excel or a Google Sheet.
 */
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// ---------- Shared validators ----------

export const locale = v.union(v.literal("fr"), v.literal("en"));
export const audience = v.union(v.literal("beginner"), v.literal("maker"), v.literal("pro"));

export const attributionValidator = v.object({
  utmSource: v.optional(v.string()),
  utmMedium: v.optional(v.string()),
  utmCampaign: v.optional(v.string()),
  utmContent: v.optional(v.string()),
  utmTerm: v.optional(v.string()),
  gclid: v.optional(v.string()),
  fbclid: v.optional(v.string()),
  landingPage: v.optional(v.string()),
  referrer: v.optional(v.string()),
});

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

export const leadType = v.union(v.literal("quote"), v.literal("contact"), v.literal("email_order"));
export const leadStatus = v.union(v.literal("new"), v.literal("contacted"), v.literal("won"), v.literal("lost"));

export const postStatus = v.union(v.literal("draft"), v.literal("scheduled"), v.literal("published"), v.literal("archived"));
export const postSource = v.union(v.literal("manual"), v.literal("automation"), v.literal("import"));

export const localizedProduct = v.object({
  shortDescription: v.string(),
  description: v.string(), // Markdown
  highlights: v.array(v.string()),
  bestFor: v.array(v.string()),
  inTheBox: v.array(v.string()),
  specs: v.array(v.object({ label: v.string(), value: v.string() })),
  faqs: v.array(v.object({ q: v.string(), a: v.string() })),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
});

const localizedTaxonomy = v.object({
  name: v.string(),
  description: v.optional(v.string()),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
});

export default defineSchema({
  products: defineTable({
    slug: v.string(),
    brand: v.string(),
    name: v.string(), // model, e.g. "A1"
    version: v.string(), // "Combo", "Standalone"…
    category: v.union(v.literal("printer"), v.literal("filament"), v.literal("accessory")),
    priceMad: v.number(),
    compareAtPriceMad: v.optional(v.number()),
    stockQty: v.number(), // units available in Casablanca
    preorderEnabled: v.boolean(), // orderable when stockQty = 0 ("Sur commande")
    restockEta: v.optional(v.string()), // free text, e.g. "mi-décembre"
    visible: v.boolean(),
    featured: v.boolean(), // shown on the home page
    sortOrder: v.number(),
    imageIds: v.array(v.id("_storage")),
    videoUrl: v.optional(v.string()),
    // Used by filters, segment pages and the quiz
    level: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("pro")),
    audiences: v.array(audience),
    multicolor: v.boolean(),
    buildSize: v.union(v.literal("small"), v.literal("medium"), v.literal("large")),
    i18n: v.object({ fr: localizedProduct, en: v.optional(localizedProduct) }),
  })
    .index("by_slug", ["slug"])
    .index("by_sortOrder", ["sortOrder"]),

  orders: defineTable({
    orderNumber: v.string(),
    productId: v.id("products"),
    productName: v.string(), // snapshot at order time
    productSlug: v.string(),
    priceMad: v.number(), // snapshot at order time
    fulfillment: v.union(v.literal("stock"), v.literal("preorder")),
    depositRequired: v.boolean(),
    fullName: v.string(),
    phone: v.string(), // normalized +212XXXXXXXXX
    email: v.optional(v.string()),
    city: v.string(),
    address: v.string(),
    preferredDay: v.optional(v.string()),
    note: v.optional(v.string()),
    source: orderSource,
    quizSummary: v.optional(v.string()),
    locale,
    attribution: v.optional(attributionValidator),
    status: orderStatus,
    adminNote: v.optional(v.string()),
    refusalReason: v.optional(v.string()),
    statusUpdatedAt: v.number(),
  })
    .index("by_orderNumber", ["orderNumber"])
    .index("by_status", ["status"])
    .index("by_phone", ["phone"]),

  /** Quote requests (pros/schools), contact messages and "order by email" requests. */
  leads: defineTable({
    type: leadType,
    name: v.string(),
    phone: v.optional(v.string()), // normalized +212…
    email: v.optional(v.string()),
    company: v.optional(v.string()),
    city: v.optional(v.string()),
    segment: v.optional(audience),
    productId: v.optional(v.id("products")),
    productName: v.optional(v.string()),
    quantity: v.optional(v.number()),
    message: v.string(),
    locale,
    attribution: v.optional(attributionValidator),
    status: leadStatus,
    adminNote: v.optional(v.string()),
    statusUpdatedAt: v.number(),
  }).index("by_status", ["status"]),

  /** Real customer reviews only, added from the admin (text, photo or WhatsApp screenshot). */
  reviews: defineTable({
    authorName: v.string(),
    city: v.optional(v.string()),
    rating: v.number(), // 1–5
    text: v.string(),
    locale,
    productId: v.optional(v.id("products")),
    segment: v.optional(audience),
    mediaIds: v.array(v.id("_storage")),
    source: v.union(v.literal("whatsapp"), v.literal("google"), v.literal("instagram"), v.literal("facebook"), v.literal("direct")),
    published: v.boolean(),
    featured: v.boolean(),
    reviewDate: v.number(),
  })
    .index("by_published", ["published", "reviewDate"])
    .index("by_product", ["productId", "published"]),

  blogCategories: defineTable({
    slug: v.string(),
    i18n: v.object({ fr: localizedTaxonomy, en: v.optional(localizedTaxonomy) }),
    sortOrder: v.number(),
  }).index("by_slug", ["slug"]),

  blogTags: defineTable({
    slug: v.string(),
    i18n: v.object({ fr: localizedTaxonomy, en: v.optional(localizedTaxonomy) }),
  }).index("by_slug", ["slug"]),

  /**
   * One row per language version. FR and EN versions of the same article share `translationKey`.
   * Ready for automation: `blog.upsertPost` (internal) is the single entry point a future daily
   * generator will call, with `source: "automation"` and a `sourceRef` to avoid duplicates.
   */
  blogPosts: defineTable({
    locale,
    translationKey: v.string(),
    slug: v.string(),
    title: v.string(),
    excerpt: v.string(),
    content: v.string(), // Markdown
    coverImageId: v.optional(v.id("_storage")),
    coverImageAlt: v.optional(v.string()),
    categoryId: v.optional(v.id("blogCategories")),
    tagIds: v.array(v.id("blogTags")),
    seoTitle: v.optional(v.string()),
    seoDescription: v.optional(v.string()),
    canonicalUrl: v.optional(v.string()),
    status: postStatus,
    publishAt: v.number(), // when it goes (or went) live
    updatedAt: v.number(),
    source: postSource,
    sourceRef: v.optional(v.string()),
    author: v.string(),
    readingMinutes: v.number(),
  })
    .index("by_locale_slug", ["locale", "slug"])
    .index("by_locale_status_publishAt", ["locale", "status", "publishAt"])
    .index("by_translationKey", ["translationKey"])
    .index("by_sourceRef", ["sourceRef"]),

  /** Single row: contact details and delivery promises, editable from /admin. */
  siteSettings: defineTable({
    whatsappNumber: v.string(), // international, digits only: 2126…
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    city: v.string(),
    deliveryInStock: v.string(), // "24–48h"
    deliveryPreorder: v.string(), // "7–14 jours"
    instagram: v.optional(v.string()),
    tiktok: v.optional(v.string()),
    facebook: v.optional(v.string()),
    openingHours: v.optional(v.string()),
  }),

  adminUsers: defineTable({
    username: v.string(), // lower-case
    displayName: v.string(),
    passwordHash: v.string(), // pbkdf2$iterations$saltB64$hashB64
    failedAttempts: v.number(),
    lockedUntil: v.optional(v.number()),
    disabled: v.boolean(),
  }).index("by_username", ["username"]),

  adminSessions: defineTable({
    userId: v.id("adminUsers"),
    tokenHash: v.string(), // SHA-256 of the token; the raw token only lives in the browser
    expiresAt: v.number(),
  }).index("by_tokenHash", ["tokenHash"]),

  counters: defineTable({
    name: v.string(),
    value: v.number(),
  }).index("by_name", ["name"]),
});
