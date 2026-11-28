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

/** Site-wide rating, or one product's own rating (Product schema must only use that product's reviews). */
export const getReviewSummary = cached("review-summary", (productId?: Id<"products">) => client().query(api.reviews.summary, { productId }), { count: 0, average: 0 });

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

// ---------- Blog ----------

/** "now" rounded to 5 minutes so blog queries are cacheable; scheduled posts appear within ~5 min. */
const blogNow = () => Math.floor(Date.now() / 300_000) * 300_000;

const _blogList = cached(
  "blog-list",
  (locale: Locale, now: number, categorySlug?: string, tagSlug?: string) => client().query(api.blog.listPublished, { locale, now, categorySlug, tagSlug }),
  [],
);
export const getBlogPosts = (locale: Locale, opts: { categorySlug?: string; tagSlug?: string } = {}) => _blogList(locale, blogNow(), opts.categorySlug, opts.tagSlug);

const _blogPost = cached("blog-post", (locale: Locale, slug: string, now: number) => client().query(api.blog.getBySlug, { locale, slug, now }), null);
export const getBlogPost = (locale: Locale, slug: string) => _blogPost(locale, slug, blogNow());
export type BlogPost = NonNullable<Awaited<ReturnType<typeof getBlogPost>>>;
export type BlogCard = Awaited<ReturnType<typeof getBlogPosts>>[number];

const _blogCats = cached("blog-categories", (locale: Locale, now: number) => client().query(api.blog.listCategories, { locale, now }), []);
export const getBlogCategories = (locale: Locale) => _blogCats(locale, blogNow());

export const getBlogCategory = cached("blog-category", (slug: string, locale: Locale) => client().query(api.blog.getCategory, { slug, locale }), null);
export const getBlogTag = cached("blog-tag", (slug: string, locale: Locale) => client().query(api.blog.getTag, { slug, locale }), null);

const _blogSitemap = cached("blog-sitemap", (now: number) => client().query(api.blog.sitemapEntries, { now }), { posts: [], categories: [] });
export const getBlogSitemap = () => _blogSitemap(blogNow());
