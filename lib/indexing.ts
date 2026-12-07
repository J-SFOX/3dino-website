/**
 * Site address + "may search engines index this deployment?"
 * - Address: NEXT_PUBLIC_SITE_URL if set (set it to https://3dino.ma on domain day), otherwise Vercel's own
 *   production URL (NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL, exposed automatically), otherwise localhost.
 * - Indexing: only production, only on a real domain (never *.vercel.app, Coolify sslip.io/nip.io/traefik.me, previews or localhost),
 *   so the temporary URL never competes with 3dino.ma.
 */
type Env = Record<string, string | undefined>;

export function resolveSiteUrl(env: Env = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function isIndexable(env: Env = process.env): boolean {
  const site = resolveSiteUrl(env);
  const prod = env.VERCEL_ENV ? env.VERCEL_ENV === "production" : env.NODE_ENV === "production";
  return prod && /^https:\/\//.test(site) && !/\.vercel\.app|sslip\.io|nip\.io|traefik\.me|localhost|127\.0\.0\.1/.test(site);
}
