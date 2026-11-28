/**
 * Server-side reads from Convex for public pages.
 * Results are cached for 60 s (Next data cache), so pages stay fast and admin edits
 * (stock, price, reviews, posts) appear on the site within a minute.
 */
import "server-only";
import { ConvexHttpClient } from "convex/browser";
import { unstable_cache } from "next/cache";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Locale } from "@/i18n/routing";

const REVALIDATE = 60;

function client() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
  return new ConvexHttpClient(url);
}

/** Wraps a Convex read in the Next cache. Errors fall back to `fallback` so a Convex hiccup never breaks a page. */
function cached<Args extends unknown[], R>(key: string, fn: (...args: Args) => Promise<R>, fallback: R) {
  const c = unstable_cache(fn, [key], { revalidate: REVALIDATE, tags: [key] });
  return async (...args: Args): Promise<R> => {
    try {
      return await c(...args);
    } catch (e) {
      console.error(`[convex-server] ${key} failed`, e);
      return fallback;
    }
  };
}

export type PublicProduct = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

export const getProducts = cached("products", (locale: Locale) => client().query(api.products.list, { locale }), []);

export const getProduct = cached("product", (slug: string, locale: Locale) => client().query(api.products.getBySlug, { slug, locale }), null);

export const getProductSitemap = cached("products-sitemap", () => client().query(api.products.sitemapEntries, {}), []);

export const getReviews = cached(
  "reviews",
  (opts: { productId?: Id<"products">; segment?: "beginner" | "maker" | "pro"; limit?: number }) => client().query(api.reviews.listPublished, opts),
  [],
);

export const getReviewSummary = cached("review-summary", () => client().query(api.reviews.summary, {}), { count: 0, average: 0 });

export const getSettings = cached("settings", () => client().query(api.settings.get, {}), {
  whatsappNumber: "",
  city: "Casablanca",
  deliveryInStock: "24–48h",
  deliveryPreorder: "7–14 jours",
});

/** WhatsApp number from admin settings, else from env. Digits only. */
export async function getWhatsappNumber() {
  const s = await getSettings();
  return (s.whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
}
