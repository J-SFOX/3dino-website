# 3dino website, V1

Bilingual (FR/EN) sales website for 3dino, 3D printers in Morocco. Cash-on-delivery orders, quote requests, WhatsApp, blog, admin.
Stack: Next.js 16 + Convex + Tailwind v4. Developer guide: [CLAUDE.md](CLAUDE.md).

## Run locally
Needs **Node 22** (`nvm use 22`).

```bash
npm install
npx convex dev        # terminal 1: backend
npm run dev           # terminal 2: site on http://localhost:3000, admin on /admin
```

First time on a new Convex deployment:
```bash
npx convex run seed:all
npx convex run adminAuth:createUser '{"username":"owner","displayName":"Owner","password":"a-long-passphrase"}'
```
Repeat `createUser` for each partner (same command with an existing username = password reset).

## Connect your own Convex account (when you have it)
1. `npx convex login` (opens the browser, sign in with your Convex account).
2. `npx convex dev --configure` → choose "create a new project" (name: `3dino`). This updates `.env.local` (`CONVEX_DEPLOYMENT`, `NEXT_PUBLIC_CONVEX_URL`).
3. `npx convex run seed:all`, then `createUser` for each partner (see above).
4. Production backend: `npx convex deploy`, then run `seed:all` and `createUser` with `--prod`.

## Deploy (Hostinger Cloud Startup: Node.js app), current setup
- hPanel Node.js app: branch `prod`, Node 22, **build script `build`**, output `.next`.
- `npm run build` runs `scripts/build.mjs`: with `CONVEX_DEPLOY_KEY` (a `prod:` key) it publishes Convex to production and builds against the **production** database; without it (your computer) it builds against development.
- Hostinger env vars: `CONVEX_DEPLOY_KEY` (prod key, permission `deployment:deploy`), `NEXT_PUBLIC_SITE_URL=https://3dino.ma`, `NEXT_PUBLIC_WHATSAPP_NUMBER`. Do **not** copy `.env.local` values (`CONVEX_DEPLOYMENT`, dev URLs) into Hostinger.
- Dev vs prod: your computer reads `.env.local` (dev, `effervescent-minnow-551`); the live site uses prod (`wooden-blackbird-883`). Each has its own admin password.
- Production build uses webpack (`next build --webpack`): Turbopack's PostCSS helper crashes in hosted build environments.

## Deploy (VPS + Coolify), alternative
- Branches: work on `dev`; **`prod` = live site**. Publishing = `git push origin dev:prod` (fast-forward).
- Coolify watches `prod` through its GitHub App and redeploys on every push. Build recipe: `nixpacks.toml` (Node 22, `npx convex deploy --cmd 'npm run build'`, `npm run start`, port 3000).
- Coolify env vars: `CONVEX_DEPLOY_KEY` (Convex → 3dino → Production → Settings → deploy key with `deployment:deploy`), `NEXT_PUBLIC_SITE_URL` (temporary sslip.io URL, then `https://3dino.ma`), optional tracking IDs.
- Temporary Coolify domains (sslip.io / nip.io / traefik.me) are noindex on purpose (`lib/indexing.ts`).

## Deploy (Vercel), alternative
1. Code on GitHub (private repo `J-SFOX/3dino-website`, branches `dev` and `prod`).
2. vercel.com → Add New → Project → import the repo (framework: Next.js, Node 22).
3. **Build command:** set in `vercel.json` (`npx convex deploy --cmd 'npm run build'`: publishes Convex functions to production, then builds with the production Convex URL). Nothing to type in Vercel.
4. **Environment variables** (Production):
   - `CONVEX_DEPLOY_KEY`: Convex dashboard → 3dino → Production → Settings → Generate Production Deploy Key
   - `NEXT_PUBLIC_SITE_URL`: leave unset until the domain is bought (the Vercel address is used automatically), then `https://3dino.ma`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: fallback number (the admin setting wins)
   - optional: `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_META_PIXEL_ID`
5. Deploy. While `NEXT_PUBLIC_SITE_URL` is a `vercel.app` address the site is **noindex** on purpose (`lib/indexing.ts`).
6. Domain day: add 3dino.ma in Vercel → Domains, set `NEXT_PUBLIC_SITE_URL=https://3dino.ma`, redeploy, submit `https://3dino.ma/sitemap.xml` in Google Search Console.

## Admin (/admin)
| Tab | What you do there |
|---|---|
| Commandes | New COD orders, status (stock −1 when "Livrée"), Darija WhatsApp confirmation message, notes, refusal reasons, stats, **CSV export** (with ad source) |
| Demandes | Quote requests (pros/schools), contact messages, orders by email |
| Produits | Price, stock, "on order" switch, photos, FR/EN texts, specs, FAQ, SEO title/description |
| Avis | Add real customer reviews (text, rating, WhatsApp screenshot or photo), publish |
| Blog | Write/schedule posts FR/EN, category, tags, cover, SEO fields |
| Réglages | WhatsApp number, phone, email, delivery times, social links |

## Tests
```bash
npm test              # 50+ unit/backend tests
npm run test:e2e      # every page FR/EN on mobile + desktop, real order, quiz, quote
```

## Before launch (owner checklist)
- [ ] Real WhatsApp Business number in admin → Réglages
- [ ] Product photos (square, ≥1200 px) + verify every spec in admin → Produits (seed only filled specs we were sure of)
- [ ] Confirm the promise "Livraison et installation à Casablanca incluses" (shown under every price)
- [ ] Add the 3 first customers' reviews (with their permission)
- [ ] Legal pages: company name/ICE/address once the company exists
- [ ] GA4, Clarity, Meta pixel IDs in Vercel env
- [ ] Buy 3dino.ma, connect Vercel, Search Console + Google Business Profile (Casablanca)
