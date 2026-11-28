# 3dino website: how to work in this repo

Sales website for **3dino** (3D printers, Morocco). Goal: **sell** (COD orders, quotes, WhatsApp), and **rank #1 on Google in Morocco**.
Business context: `../00-overview.md`, funnel `../strategy/funnel.md`, approved design `../strategy/website-v1-design.md`.
See also `AGENTS.md` (Next 16 is newer than most training data: read `node_modules/next/dist/docs/` before using an unfamiliar API).

## Stack
- **Next.js 16** (App Router, server components, `proxy.ts` = middleware), **React 19**, **TypeScript**, **Tailwind v4** (tokens in `app/globals.css`).
- **next-intl 4** for locale routing only: FR default at `/`, EN at `/en`, translated slugs in `i18n/routing.ts`. Arabic is planned (`ar`, RTL already handled by `localeDir`).
- **Convex** = database + backend (`convex/`). Public pages read through `lib/convex-server.ts` (cached 60 s). Public forms write with `ConvexHttpClient` (`lib/convex-browser.ts`). Only `/admin` uses the live React client.
- Node 22 (`source ~/.nvm/nvm.sh && nvm use 22`).

## Commands
```bash
npx convex dev          # backend (local or the linked cloud deployment), keep running
npm run dev             # site on http://localhost:3000 (restart it after adding new route folders)
npm test                # vitest: convex/*.test.ts (convex-test) + lib/*.test.ts
npm run test:e2e        # playwright smoke tests (needs dev server + convex running)
npx tsc --noEmit        # type check
npm run build           # production build
npx convex run seed:all # starter products, blog categories, starter article (idempotent)
npx convex run adminAuth:createUser '{"username":"x","displayName":"X","password":"10+ chars"}'  # add/reset an admin
```

## Folder map
| Path | What |
|---|---|
| `app/[locale]/…` | Public pages. Folder names = French internal paths; EN URLs come from `i18n/routing.ts` |
| `app/admin/` | Back-office (own root layout, French, noindex) |
| `app/sitemap.ts`, `app/robots.ts`, `app/[locale]/opengraph-image.tsx`, `app/icon.svg` | SEO files |
| `components/ui/` | Design-system primitives (Button, Badge, Card, Field, Section, Accordion) |
| `components/site/` | Site blocks (Header, Footer, ProductCard, marketing sections, WhatsApp buttons) |
| `components/order/` | COD order form, lead form (quote / contact / email order) |
| `components/admin/` | Admin tabs |
| `components/blog/`, `components/quiz/`, `components/tracking/`, `components/seo/` | Feature components |
| `lib/content/fr.ts`, `en.ts` | **All site copy.** `en.ts` must have the same shape as `fr.ts` (TypeScript enforces it) |
| `lib/seo.ts`, `lib/jsonld.ts`, `lib/sitemap.ts` | Metadata/hreflang, schema.org, sitemap builder |
| `lib/track.ts`, `lib/attribution.ts` | Analytics fan-out (consent-gated), first-touch UTM/click-id capture |
| `lib/quiz.ts` | Quiz questions + scoring |
| `convex/schema.ts` | Data model (read its header comment) |

## Conventions
- **Copy**: never hard-code text in components; add it to `lib/content/fr.ts` and `en.ts`. Placeholders `{inStock}`, `{preorder}` are filled with the delivery times from admin settings (`fill()`).
- **Every public page**: `setupPage(params)` first, `generateMetadata` with `buildMetadata()`, exactly one `<h1>`, `<Breadcrumbs>` (except home; it also emits BreadcrumbList JSON-LD).
- **Links**: import `Link` from `@/i18n/navigation` with the internal French pathname (`/imprimantes-3d/[slug]`); it outputs the right URL per language.
- **Admin functions**: first line `await requireAdmin(ctx, token)`. Public mutations validate and trim input, and have a honeypot (`website` field).
- **Money** in MAD integers, **dates** in epoch ms, phone numbers normalized to `+212XXXXXXXXX` (`lib/phone.ts`, shared by browser and backend).
- **No invented proof**: reviews only from the admin (real customers), no fake counters, no fake scarcity (stock hints come from real `stockQty`).
- **Tests first** for logic (`lib/*`, `convex/*`). E2E smoke tests cover every route in both languages.
- Server Convex errors throw `ConvexError("French message")`, and the UI shows `err.data`. A mutation that must persist something on failure **returns** `{ok:false}` instead of throwing (Convex rolls back on throw; see `adminAuth.signIn`).

## Design system (decided 2026-11-28)
Inspired by turboesim.com (layout, pill CTAs, cards, trust/guarantee blocks) and spielfilm.net (airy, near-black ink, one warm accent, WhatsApp screenshot reviews). Notes: `../research/website-design-references.md`.
- Palette: print-shop CMYK + hot filament. Ink `#131C27`, muted `#5B6675`, paper `#F6F7F9`, line `#E4E7EC`, **filament orange `#E8590C` (accent) / `#CC4A0A` (CTA background, AA with white)**, process cyan `#0E7490` (links, info), stock green `#15803D`, on-order amber `#B45309`, WhatsApp `#25D366` with **ink text** (white fails contrast). CMYK stripe `#00A3E0 #E5007E #FFD500 #131C27` = logo and dividers only.
- **Orange is only for the main buying action.** Secondary actions use outline buttons.
- Font: Plus Jakarta Sans (`next/font`). Pill buttons ≥ 48 px tall. Cards 16 px radius + 1 px border, almost no shadows. Max width 1200 px. Sections 64 px (mobile) / 96 px (desktop).
- No animations beyond hover/focus. Mobile-first: checked at 375 / 768 / 1280. Product pages have a sticky mobile order bar (`data-sticky-cta` lifts the WhatsApp button above it).
- Preview every component at `/styleguide` (noindex).

## Sales funnel in code
- 3 audience doors on home → `/debuter-impression-3d` (beginners), `/imprimantes-3d` (know what they want: filters + compare table), `/professionnels` (quote form).
- Product page = decision page: price, live stock badge, "included", **inline COD form**, WhatsApp, "order by email" (lead), FAQ, reviews, similar.
- Availability: `stockQty > 0` → In stock (24–48h); else `preorderEnabled` → On order (7–14 days, deposit handled offline after the call); else unavailable (WhatsApp only).
- Duplicate guard: same phone + product within 24 h returns the same order number.
- Thank-you page asks for a WhatsApp confirmation (cuts refusals).
- Every order/lead stores `attribution` (utm_*, gclid, fbclid, landing page, referrer; first touch, 30 days). **Future CSV/Sheet journey merge** joins on phone/email + these fields (orders CSV export in admin already includes them).

## Tracking
GA4 + Microsoft Clarity + Meta pixel, IDs in env (`NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_META_PIXEL_ID`). Loaded **only after cookie consent**. Banner is hidden while no ID is set.
Events (`lib/track.ts`): `whatsapp_click` (with `placement`), `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `generate_lead`, `quiz_complete` (Meta: Contact, ViewContent, AddToCart, InitiateCheckout, Purchase, Lead, custom QuizComplete).

## Blog automation contract (not built yet)
Single entry point: `internal.blog.upsertPost` (see header of `convex/blog.ts`). Send `source: "automation"` + a stable `sourceRef` (idempotent), `status: "scheduled"` + `publishAt` to queue posts. Category must exist (`guides`, `debuter`, `tutoriels`, `business`, `actualites`); tags are auto-created. FR/EN versions share `translationKey`. Scheduled posts go live within ~5 min of `publishAt`.

## SEO rules
- Canonical + hreflang (`fr-MA`, `en`, `x-default` = FR) on every page via `buildMetadata`. Pages missing in a language don't list it.
- JSON-LD: Store (layout), Product+Offer (MAD) on products, FAQPage (/faq and product FAQs), Article (posts), BreadcrumbList.
- Noindex: admin, thank-you, styleguide, tag pages, empty categories, `/avis` while there are no reviews. robots.txt blocks non-production deployments.
- Filtered catalog URLs (`?stock=…`) are `rel=nofollow` + disallowed; canonical stays the clean URL.
