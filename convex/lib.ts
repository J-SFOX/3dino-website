import { ConvexError } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";

/**
 * V1 admin protection: a single password stored as a Convex environment variable.
 * Set it with:  npx convex env set ADMIN_PASSWORD "a-long-secret"
 * Upgrade to Convex Auth (real user accounts) when more people need access.
 */
export function requireAdmin(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new ConvexError("ADMIN_PASSWORD is not set on the Convex deployment.");
  }
  if (password !== expected) {
    throw new ConvexError("Mot de passe incorrect.");
  }
}

/** Accepts 06…, 07…, 05…, +212…, 00212… with spaces/dashes. Returns +212XXXXXXXXX or null. */
export function normalizeMoroccanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.\-()]/g, "");
  const match = cleaned.match(/^(?:\+212|00212|212|0)([5-7]\d{8})$/);
  return match ? `+212${match[1]}` : null;
}

export type Availability = "in_stock" | "preorder" | "unavailable";

export function availabilityOf(p: Doc<"products">): Availability {
  if (p.stockQty > 0) return "in_stock";
  if (p.preorderEnabled) return "preorder";
  return "unavailable";
}

/** Public shape of a product: resolves image URLs and computes availability. */
export async function toPublicProduct(ctx: QueryCtx, p: Doc<"products">) {
  const imageUrls = (
    await Promise.all(p.imageIds.map((id) => ctx.storage.getUrl(id)))
  ).filter((u): u is string => u !== null);
  return { ...p, imageUrls, availability: availabilityOf(p) };
}
