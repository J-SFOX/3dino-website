/**
 * /imprimantes-3d/[slug]
 * - Brand slugs (bambu-lab, creality) → brand landing page (SEO: "bambu lab maroc").
 * - Otherwise → product page = the decision page: price, live stock, what's included, inline COD form,
 *   sticky mobile order bar, specs, FAQ, reviews, similar machines.
 */
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { TrackedLink } from "@/components/site/TrackedLink";
import { Section } from "@/components/ui/Section";
import { Accordion } from "@/components/ui/Accordion";
import { CompareTable } from "@/components/site/Catalog";
import { CheckIcon, MailIcon } from "@/components/site/Icons";
import { ProductCard } from "@/components/site/ProductCard";
import { AvailabilityBadge, Price, ProductImage, StockHint } from "@/components/site/ProductBits";
import { ProductGallery } from "@/components/site/ProductGallery";
import { TrackView } from "@/components/site/TrackView";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Breadcrumbs, FaqSection, Guarantees, PageHero, ReviewsSection, Steps } from "@/components/site/marketing";
import { LeadForm } from "@/components/order/LeadForm";
import { OrderForm } from "@/components/order/OrderForm";
import { routing, type Locale } from "@/i18n/routing";
import { redirect } from "@/i18n/navigation";
import { BRANDS, type BrandSlug } from "@/lib/business";
import { fill, getContent } from "@/lib/content";
import { getProduct, getProducts, getReviews, getReviewSummary, type PublicProduct } from "@/lib/convex-server";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd, productLd } from "@/lib/jsonld";
import { renderMarkdown } from "@/lib/markdown";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";
import { formatMad } from "@/lib/format";

type Params = PageProps<"/[locale]/imprimantes-3d/[slug]">;
const brandOf = (slug: string) => BRANDS.find((b) => b.slug === slug);

export async function generateStaticParams() {
  const out: { locale: string; slug: string }[] = [];
  for (const locale of routing.locales) {
    for (const b of BRANDS) out.push({ locale, slug: b.slug });
    for (const p of await getProducts(locale)) out.push({ locale, slug: p.slug });
  }
  return out;
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const c = getContent(locale);
  const l = locale as Locale;
  const href = { pathname: "/imprimantes-3d/[slug]" as const, params: { slug } };
  const brand = brandOf(slug);
  if (brand) {
    const b = c.brand[brand.slug];
    return buildMetadata({ locale: l, href, title: b.metaTitle, description: b.metaDescription });
  }
  const p = await getProduct(slug, l);
  if (!p) return { title: c.notFound.h1, robots: { index: false } };
  const title =
    p.t.seoTitle ||
    (l === "en" ? `${p.fullName} in Morocco: price ${formatMad(p.priceMad)}, stock | 3dino` : `${p.fullName} au Maroc : prix ${formatMad(p.priceMad)}, stock | 3dino`);
  const description = (p.t.seoDescription || `${p.t.shortDescription} ${c.common.cod}.`).slice(0, 160);
  // French always exists; English only when the product has English content.
  return buildMetadata({ locale: l, href, title, description, image: p.imageUrls[0], locales: p.hasEnglish ? ["fr", "en"] : ["fr"] });
}

export default async function ProductOrBrandPage({ params }: Params) {
  const { slug } = await params;
  const brand = brandOf(slug);
  return brand ? <BrandPage params={params} brand={brand.slug} /> : <ProductPage params={params} />;
}

async function BrandPage({ params, brand }: { params: Params["params"]; brand: BrandSlug }) {
  const { locale, c, d, whatsapp } = await setupPage(params);
  const all = await getProducts(locale);
  const name = BRANDS.find((b) => b.slug === brand)!.name;
  const products = all.filter((p) => p.brand === name);
  const b = c.brand[brand];
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.product.breadcrumb, href: "/imprimantes-3d" }, { label: name }]} />
      <PageHero title={b.h1} lead={b.lead}>
        <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement={`brand_${brand}`} />
      </PageHero>
      <div className="container-page pb-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => <ProductCard key={p._id} p={p} c={c} d={d} headingLevel="h2" priority={i < 3} />)}
        </div>
        {products.length > 1 && <CompareTable products={products} c={c} />}
      </div>
      <Guarantees c={c} />
      <FaqSection title={c.home.faqTitle} items={c.faq.slice(0, 5)} d={d} />
    </>
  );
}

async function ProductPage({ params }: { params: Params["params"] }) {
  const { locale, c, d, whatsapp, settings } = await setupPage(params);
  const { slug } = await params;
  const p = await getProduct(slug, locale);
  if (!p) {
    // Exists in French but not translated yet: send English visitors to the English catalog instead of a 404.
    if (locale !== "fr" && (await getProduct(slug, "fr"))) redirect({ href: "/imprimantes-3d", locale });
    notFound();
  }
  const [all, productReviews, rating] = await Promise.all([getProducts(locale), getReviews({ productId: p._id, limit: 6 }), getReviewSummary(p._id)]);
  const reviews = productReviews.length ? productReviews : await getReviews({ limit: 3 });
  const similar = pickSimilar(p, all);
  const v = { inStock: d.deliveryInStock, preorder: d.deliveryPreorder, city: settings.city };
  const waMessage = fill(c.common.whatsappProduct, { product: p.fullName });
  const orderable = p.availability !== "unavailable";

  return (
    <>
      <JsonLd data={productLd(p, locale, rating)} />
      {p.t.faqs.length > 0 && <JsonLd data={faqLd(p.t.faqs)} />}
      <TrackView event="view_item" params={{ currency: "MAD", value: p.priceMad, items: [{ item_id: p.slug, item_name: p.fullName, item_brand: p.brand, price: p.priceMad }] }} />
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.product.breadcrumb, href: "/imprimantes-3d" }, { label: p.brand, href: { pathname: "/imprimantes-3d/[slug]", params: { slug: BRANDS.find((b) => b.name === p.brand)?.slug ?? "bambu-lab" } } }, { label: p.fullName }]} />

      <section className="container-page grid gap-10 pt-6 pb-16 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-14">
        {/* Left: images + key info (mobile shows the buy box right after the title block) */}
        <div className="min-w-0">
          {p.imageUrls.length ? <ProductGallery images={p.imageUrls} alt={p.fullName} /> : <ProductImage p={p} priority sizes="(min-width: 1024px) 560px, 92vw" label={c.product.noPhoto} />}
        </div>

        <div className="min-w-0 lg:row-span-2">
          <div className="lg:sticky lg:top-24">
            <p className="text-sm font-semibold tracking-wide text-muted uppercase">{p.brand}</p>
            <h1 className="mt-1 text-[2rem] leading-tight font-extrabold tracking-tight md:text-4xl">{p.fullName}</h1>
            <p className="mt-3 text-lg text-ink-soft">{p.t.shortDescription}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <AvailabilityBadge p={p} c={c} d={d} />
              {p.multicolor && <Badge tone="info">{c.common.multicolor}</Badge>}
              <Badge>{c.common.levels[p.level]}</Badge>
            </div>
            <div className="mt-5">
              <Price p={p} size="lg" />
              <p className="mt-1 text-sm text-muted">{c.product.priceNote}</p>
              <div className="mt-2"><StockHint p={p} c={c} /></div>
            </div>

            <div className="mt-6 rounded-card bg-paper p-5">
              <p className="font-bold">{c.product.included}</p>
              <ul className="mt-3 space-y-2 text-[0.9375rem]">
                {p.t.highlights.map((h) => <li key={h} className="flex gap-2"><CheckIcon className="mt-0.5 size-5 shrink-0 text-stock" />{h}</li>)}
              </ul>
            </div>

            <div id="commander" className="card mt-6 scroll-mt-24 p-5 md:p-6">
              <h2 className="text-xl font-bold">{c.product.orderTitle}</h2>
              <p className="mt-1 text-sm text-muted">
                {p.availability === "in_stock" ? fill(c.product.stockNote, v) : p.availability === "preorder" ? fill(c.product.preorderNote, v) : c.product.unavailableNote}
              </p>
              <div className="mt-5">
                {orderable ? (
                  <OrderForm product={{ _id: p._id, fullName: p.fullName, priceMad: p.priceMad, slug: p.slug }} t={c.orderForm} />
                ) : (
                  <WhatsAppButton number={whatsapp} message={waMessage} label={c.common.askWhatsapp} placement="product_unavailable" className="w-full" />
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {orderable && <WhatsAppButton number={whatsapp} message={waMessage} label={c.common.askWhatsapp} placement="product_page" variant="secondary" className="w-full" />}
              <details className="card group p-4">
                <summary className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold"><MailIcon className="size-5 text-cyan-600" />{c.product.emailAlt} <span className="text-cyan-600 underline">{c.product.emailAltCta}</span></summary>
                <div className="mt-4"><LeadForm type="email_order" t={c.leadForm} products={[{ _id: p._id, fullName: p.fullName }]} defaultProductId={p._id} /></div>
              </details>
            </div>
          </div>
        </div>

        {/* Details under the gallery */}
        <div className="min-w-0 space-y-12">
          {p.t.bestFor.length > 0 && (
            <section aria-labelledby="best-for">
              <h2 id="best-for" className="text-h3">{c.product.bestFor}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {p.t.bestFor.map((b) => <li key={b} className="rounded-card bg-cyan-50 p-4 font-semibold text-cyan-700">{b}</li>)}
              </ul>
            </section>
          )}
          {p.t.description && (
            <section aria-labelledby="description">
              <h2 id="description" className="text-h3">{c.product.description}</h2>
              <div className="prose-3dino mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.t.description) }} />
            </section>
          )}
          {p.t.specs.length > 0 && (
            <section aria-labelledby="specs">
              <h2 id="specs" className="text-h3">{c.product.specs}</h2>
              <dl className="mt-4 divide-y divide-line rounded-card border border-line">
                {p.t.specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-2 gap-4 px-4 py-3 text-[0.9375rem]">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="font-semibold">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {p.t.inTheBox.length > 0 && (
            <section aria-labelledby="box">
              <h2 id="box" className="text-h3">{c.product.inTheBox}</h2>
              <ul className="mt-4 space-y-2">{p.t.inTheBox.map((b) => <li key={b} className="flex gap-2"><CheckIcon className="mt-0.5 size-5 shrink-0 text-cyan-600" />{b}</li>)}</ul>
            </section>
          )}
          {p.t.faqs.length > 0 && (
            <section aria-labelledby="pfaq">
              <h2 id="pfaq" className="text-h3 mb-4">{c.product.faq}</h2>
              <Accordion items={p.t.faqs} />
            </section>
          )}
        </div>
      </section>

      <Steps id="how" eyebrow={c.home.howEyebrow} title={c.home.howTitle} steps={c.home.how} tone="ink" />
      <ReviewsSection reviews={reviews} c={c} locale={locale} title={productReviews.length ? c.product.reviews : c.home.reviewsTitle} />
      <FaqSection title={c.home.faqTitle} items={c.faq.slice(0, 6)} d={d} tone="paper" />

      {similar.length > 0 && (
        <Section id="similar" title={c.product.similar}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <ProductCard key={s._id} p={s} c={c} d={d} />)}</div>
        </Section>
      )}

      {/* Sticky mobile order bar */}
      {orderable && (
        <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{p.fullName}</p>
              <p className="font-extrabold">{formatMad(p.priceMad)}</p>
            </div>
            <TrackedLink event="add_to_cart" params={{ currency: "MAD", value: p.priceMad, items: [{ item_id: p.slug, item_name: p.fullName, price: p.priceMad }] }} href="#commander" className={buttonClass("primary")}>{c.common.order}</TrackedLink>
          </div>
        </div>
      )}
      {orderable && <div className="h-20 lg:hidden" aria-hidden />}
    </>
  );
}

/** Same audience first, then closest price. */
function pickSimilar(p: PublicProduct, all: PublicProduct[]) {
  return all
    .filter((x) => x._id !== p._id)
    .sort((a, b) => {
      const sa = a.audiences.some((x) => p.audiences.includes(x)) ? 0 : 1;
      const sb = b.audiences.some((x) => p.audiences.includes(x)) ? 0 : 1;
      return sa - sb || Math.abs(a.priceMad - p.priceMad) - Math.abs(b.priceMad - p.priceMad);
    })
    .slice(0, 3);
}
