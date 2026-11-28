# 3dino website (V1: COD + WhatsApp)

React 19 + Vite + TypeScript + Tailwind v4 + React Router, with Convex as backend/database.
Funnel spec: `../strategy/funnel.md`.

## Run locally
Needs **Node 22+** (`nvm use 22`).

```bash
npm install
npx convex dev          # terminal 1: backend (local, or your Convex account after `npx convex login`)
npm run dev             # terminal 2: site on http://localhost:5173
```

First time on a new deployment:
```bash
npx convex run seed:products                         # 7 starter printers (prices from the first-order sheet)
npx convex env set ADMIN_PASSWORD "a-long-secret"    # password for /admin
```

## Pages
| URL | What |
|---|---|
| `/` | Home: promise, why 3dino, products, how it works, FAQ, WhatsApp CTA |
| `/imprimantes` | Catalog with filters (in stock / brand) |
| `/imprimantes/:slug` | Product page: price, stock status, COD form, WhatsApp, sticky mobile CTA |
| `/quiz` | 5 questions → recommended machine → order or WhatsApp (answers sent along) |
| `/merci/:orderNumber` | Thank-you + "Confirm on WhatsApp" |
| `/faq`, `/a-propos`, `/livraison-garantie` | Info pages (draft copy) |
| `/admin` | Orders (status, Darija confirmation message, notes, refusal reasons, stats) + products (price, stock, photos, specs) |

## Business rules in code
- Stock > 0 → "En stock 24–48h", full COD. Stock = 0 + pre-order on → "Sur commande 7–14 jours", 50% deposit flagged.
- Moroccan phone validation (06/07/05, +212) and normalization to +212…
- Same phone + same product within 24h → no duplicate order.
- Order marked "Livrée" → stock −1 (put back if undone).
- Hidden honeypot field against bots.

## Where to edit things
- Business settings (delays, deposit %, socials): `src/config.ts`
- Site copy (why us, steps, FAQ): `src/content.ts`
- Products, photos, stock, prices: `/admin`
- WhatsApp number & tracking IDs: `.env.local` (see `.env.example`)

## Go live (checklist)
1. `npx convex login`, then `npx convex deploy` for a production backend; set `ADMIN_PASSWORD` there.
2. Host the frontend (Vercel/Netlify/Cloudflare Pages) with `VITE_CONVEX_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_META_PIXEL_ID`, `VITE_GA4_ID`. Build command: `npx convex deploy --cmd 'npm run build'`.
3. SPA fallback: rewrite all routes to `/index.html`.
4. Point the domain (3dino.ma) to the host.

## Known limits (V1)
- Admin = one shared password. Move to Convex Auth when more people need accounts.
- Client-side rendering: fine for ads/social traffic, weaker for Google SEO. Add prerendering/SSR before investing in SEO against tagin3d.ma.
- No Meta Conversions API yet (browser pixel only).
