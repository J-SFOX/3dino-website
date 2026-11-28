/** Shared backend helpers: validation, availability, admin guard, public shapes. */
import { ConvexError } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";

// ---------- Validation ----------

/** Accepts 06…, 07…, 05…, +212…, 00212… with spaces/dots/dashes. Returns +212XXXXXXXXX or null. */
export function normalizeMoroccanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.\-()]/g, "");
  const match = cleaned.match(/^(?:\+212|00212|212|0)([5-7]\d{8})$/);
  return match ? `+212${match[1]}` : null;
}

export function normalizeEmail(raw: string | undefined): string | null {
  if (!raw) return null;
  const email = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) ? email : null;
}

/** Trims, caps length and drops empty strings (protects the DB from huge pasted text). */
export function clean(value: string | undefined, max = 2000): string | undefined {
  const v = value?.trim().slice(0, max);
  return v ? v : undefined;
}

// ---------- Availability ----------

export type Availability = "in_stock" | "preorder" | "unavailable";

export function availabilityOf(p: Pick<Doc<"products">, "stockQty" | "preorderEnabled">): Availability {
  if (p.stockQty > 0) return "in_stock";
  if (p.preorderEnabled) return "preorder";
  return "unavailable";
}

export type Locale = "fr" | "en";

/** Public shape of a product for one language. Returns null when that language has no content. */
export async function toPublicProduct(ctx: QueryCtx, p: Doc<"products">, locale: Locale) {
  const t = locale === "en" ? p.i18n.en : p.i18n.fr;
  if (!t) return null;
  const imageUrls = (await Promise.all(p.imageIds.map((id) => ctx.storage.getUrl(id)))).filter((u): u is string => u !== null);
  return {
    _id: p._id,
    slug: p.slug,
    brand: p.brand,
    name: p.name,
    version: p.version,
    fullName: `${p.brand} ${p.name}${p.version && p.version !== "Standalone" ? ` ${p.version}` : ""}`,
    category: p.category,
    priceMad: p.priceMad,
    compareAtPriceMad: p.compareAtPriceMad,
    stockQty: p.stockQty,
    restockEta: p.restockEta,
    featured: p.featured,
    level: p.level,
    audiences: p.audiences,
    multicolor: p.multicolor,
    buildSize: p.buildSize,
    videoUrl: p.videoUrl,
    imageUrls,
    availability: availabilityOf(p),
    hasEnglish: Boolean(p.i18n.en),
    t,
  };
}

// ---------- Admin guard ----------

/** SHA-256 hex of a string (used to store session tokens without keeping the raw value). */
export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Finds the session row for a raw browser token. */
export async function findSession(ctx: QueryCtx, token: string): Promise<Doc<"adminSessions"> | null> {
  if (!token || token.length < 20) return null;
  const tokenHash = await sha256Hex(token);
  return ctx.db
    .query("adminSessions")
    .withIndex("by_tokenHash", (q) => q.eq("tokenHash", tokenHash))
    .unique();
}

/** Returns the signed-in admin or null (unknown, expired or disabled → null). */
export async function getAdmin(ctx: QueryCtx, token: string): Promise<Doc<"adminUsers"> | null> {
  const session = await findSession(ctx, token);
  if (!session || session.expiresAt < Date.now()) return null;
  const user = await ctx.db.get(session.userId);
  return user && !user.disabled ? user : null;
}

/** Throws unless `token` belongs to a valid admin session. Call first in every admin function. */
export async function requireAdmin(ctx: QueryCtx, token: string): Promise<Doc<"adminUsers">> {
  const user = await getAdmin(ctx, token);
  if (!user) throw new ConvexError("Accès refusé : reconnectez-vous.");
  return user;
}
