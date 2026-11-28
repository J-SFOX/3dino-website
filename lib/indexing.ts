/**
 * Should search engines index this deployment?
 * Only production, and only on the real domain: never Vercel previews, never *.vercel.app, never localhost.
 * Used by app/robots.ts (and the root metadata robots tag) so the temporary URL never competes with 3dino.ma.
 */
export function isIndexable(env: Record<string, string | undefined> = process.env): boolean {
  const site = env.NEXT_PUBLIC_SITE_URL ?? "";
  const prod = env.VERCEL_ENV ? env.VERCEL_ENV === "production" : env.NODE_ENV === "production";
  return prod && /^https:\/\//.test(site) && !/\.vercel\.app|localhost|127\.0\.0\.1/.test(site);
}
