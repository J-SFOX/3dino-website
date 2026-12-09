#!/usr/bin/env node
/**
 * Single build entry point for every host (`npm run build`).
 *
 * - On the hosting server (CONVEX_DEPLOY_KEY is set, a `prod:` key):
 *     publishes the Convex functions/schema to PRODUCTION, then builds Next.js with the
 *     production Convex URL injected by `convex deploy` (it overrides any stale
 *     NEXT_PUBLIC_CONVEX_URL left in the host's settings).
 * - On a developer machine (no CONVEX_DEPLOY_KEY):
 *     plain Next.js build using .env.local (= development). Never touches production.
 *
 * Webpack is used instead of Turbopack: Turbopack's PostCSS helper crashes in hosted builds.
 */
import { spawn } from "node:child_process";

const NEXT_BUILD = "next build --webpack";
const key = process.env.CONVEX_DEPLOY_KEY?.trim();

const command = key ? `npx convex deploy --cmd "${NEXT_BUILD}"` : `npx ${NEXT_BUILD}`;
console.log(key ? "▶ Production build: deploying Convex functions, then building the site" : "▶ Local build (development database, Convex not deployed)");
if (key && !key.startsWith("prod:")) {
  console.warn("⚠ CONVEX_DEPLOY_KEY does not start with 'prod:'. The live site would use a NON-production database.");
}

const child = spawn(command, { stdio: "inherit", shell: true, env: process.env });
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
