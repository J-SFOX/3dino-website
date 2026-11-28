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

## Deploy (Vercel)
1. Import the repo in Vercel (framework: Next.js).
2. Environment variables: `NEXT_PUBLIC_SITE_URL=https://3dino.ma`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `CONVEX_DEPLOY_KEY` (from the Convex dashboard → Settings → Deploy key).
3. Build command: `npx convex deploy --cmd 'npm run build'`.
4. Add the domain 3dino.ma, then submit `https://3dino.ma/sitemap.xml` in Google Search Console.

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
