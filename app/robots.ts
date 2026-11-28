import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { isIndexable } from "@/lib/indexing";

/** Real domain in production: index everything except admin, thank-you pages, styleguide and filtered catalog URLs.
 *  Preview deployments (VERCEL_ENV !== "production") are fully blocked so they never compete with the real site. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/merci/", "/en/thank-you/", "/styleguide", "/en/styleguide", "/*?*stock=", "/*?*brand=", "/*?*level="],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
