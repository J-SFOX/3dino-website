/**
 * Home: awareness → consideration → decision on one page.
 * Hero (promise + 2 CTAs + trust) → 3 audience doors → recommended machines → why us → how it works
 * → reviews (if any) → uses → guarantees → FAQ → final CTA.
 */
import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { ProductCard } from "@/components/site/ProductCard";
import { AvailabilityBadge, Price, ProductImage } from "@/components/site/ProductBits";
import { FaqSection, FeatureCards, FinalCta, Guarantees, ReviewsSection, SegmentDoors, Steps, TrustBar, WhyGrid } from "@/components/site/marketing";
import { ArrowRightIcon } from "@/components/site/Icons";
import { Link } from "@/i18n/navigation";
import { getProducts, getReviews } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";
import { getContent } from "@/lib/content";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/", title: c.meta.homeTitle, description: c.meta.homeDescription });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale, c, d, whatsapp } = await setupPage(params);
  const [products, reviews] = await Promise.all([getProducts(locale), getReviews({ limit: 6 })]);
  const featured = products.filter((p) => p.featured);
  const showcase = featured.length ? featured : products;
  const hero = products.find((p) => p.availability === "in_stock" && p.featured) ?? showcase[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="container-page grid items-center gap-12 pt-10 pb-16 md:pt-16 md:pb-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow mb-4">{c.home.eyebrow}</p>
            <h1 className="text-display">{c.home.h1}</h1>
            <p className="text-lead mt-6 max-w-xl">{c.home.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/imprimantes-3d" size="lg">{c.home.ctaPrimary}</ButtonLink>
              <ButtonLink href="/quelle-imprimante-3d-choisir" variant="secondary" size="lg">{c.home.ctaSecondary}</ButtonLink>
            </div>
            <div className="mt-10 max-w-xl"><TrustBar items={c.home.trust} /></div>
          </div>
          {hero && (
            <div className="relative">
              <div aria-hidden className="absolute -inset-6 -z-0 rounded-[2rem] bg-paper" />
              <Link href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: hero.slug } }} className="group relative block">
                <ProductImage p={hero} priority sizes="(min-width: 1024px) 480px, 90vw" className="bg-white" label={c.product.noPhoto} />
                <div className="card absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 p-4 shadow-soft">
                  <div>
                    <p className="font-bold">{hero.fullName}</p>
                    <div className="mt-1"><AvailabilityBadge p={hero} c={c} d={d} /></div>
                  </div>
                  <div className="text-right"><Price p={hero} /></div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      <SegmentDoors c={c} d={d} />

      {showcase.length > 0 && (
        <Section id="featured" eyebrow={c.home.featuredEyebrow} title={c.home.featuredTitle} intro={c.home.featuredIntro}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.slice(0, 6).map((p) => <ProductCard key={p._id} p={p} c={c} d={d} />)}
          </div>
          <div className="mt-10">
            <ButtonLink href="/imprimantes-3d" variant="secondary">
              {c.catalog.h1} ({products.length}) <ArrowRightIcon className="size-4" />
            </ButtonLink>
          </div>
        </Section>
      )}

      <WhyGrid c={c} d={d} />
      <Steps id="how" eyebrow={c.home.howEyebrow} title={c.home.howTitle} steps={c.home.how} tone="ink" />
      <ReviewsSection reviews={reviews} c={c} locale={locale} eyebrow={c.home.reviewsEyebrow} title={c.home.reviewsTitle} cta={<ButtonLink href="/avis" variant="secondary">{c.reviewsPage.h1}</ButtonLink>} />
      <Section id="uses" eyebrow={c.home.useCasesEyebrow} title={c.home.useCasesTitle} tone="paper">
        <FeatureCards items={c.home.useCases} />
      </Section>
      <Guarantees c={c} tone="white" />
      <FaqSection title={c.home.faqTitle} items={c.faq.slice(0, 6)} d={d} tone="paper" more={<Link href="/faq" className="font-semibold text-cyan-600 underline">{c.faqPage.h1} →</Link>} />
      <FinalCta c={c} whatsapp={whatsapp} title={c.home.finalTitle} text={c.home.finalText} placement="home_final" />
    </>
  );
}
