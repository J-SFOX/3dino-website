import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** Convex file storage URLs (product photos, review screenshots, blog covers). */
const convexHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_CONVEX_URL ?? "http://127.0.0.1:3210");
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.convex.cloud" },
      { protocol: "https", hostname: "*.convex.site" },
      ...(convexHost
        ? [{ protocol: convexHost.protocol.replace(":", "") as "http" | "https", hostname: convexHost.hostname, port: convexHost.port }]
        : []),
    ],
    // Local Convex runs on 127.0.0.1: allow it in development only.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default withNextIntl(nextConfig);
