import type { MetadataRoute } from "next";
import { getBlogSitemap, getProductSitemap, getReviewSummary } from "@/lib/convex-server";
import { buildSitemap } from "@/lib/sitemap";

export const revalidate = 3600;

/** /sitemap.xml: every indexable page in FR and EN with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, blog, reviews] = await Promise.all([getProductSitemap(), getBlogSitemap(), getReviewSummary()]);
  return buildSitemap({ products, posts: blog.posts, categories: blog.categories, reviewsCount: reviews.count });
}
