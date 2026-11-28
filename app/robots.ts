import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** Production: index everything except admin, thank-you pages, styleguide and filtered catalog URLs.
 *  Preview deployments (VERCEL_ENV !== "production") are fully blocked so they never compete with the real site. */
export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production";
  if (!isProd) return { rules: { userAgent: "*", disallow: "/" } };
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
