/** Segment 3, pros / schools / sellers: use cases, offer, production machines, quote form. */
import { ButtonA } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { LeadForm } from "@/components/order/LeadForm";
import { ProductCard } from "@/components/site/ProductCard";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Breadcrumbs, FeatureCards, PageHero, ReviewsSection } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getProducts, getReviews } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/professionnels">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/professionnels", title: c.meta.prosTitle, description: c.meta.prosDescription });
}

export default async function ProsPage({ params }: PageProps<"/[locale]/professionnels">) {
  const { locale, c, d, whatsapp } = await setupPage(params);
  const t = c.pros;
  const [products, reviews] = await Promise.all([getProducts(locale), getReviews({ segment: "pro", limit: 3 })]);
  const picks = products.filter((p) => p.audiences.includes("pro"));
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.pros }]} />
      <PageHero eyebrow={t.eyebrow} title={t.h1} lead={t.lead}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonA href="#devis" size="lg">{t.ctaQuote}</ButtonA>
          <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={t.ctaWhatsapp} placement="pros_hero" variant="secondary" size="lg" />
        </div>
      </PageHero>
      <Section id="profiles" title={t.profilesTitle} tone="paper"><FeatureCards items={t.profiles} /></Section>
      <Section id="offer" title={t.offerTitle}><FeatureCards items={t.offer} /></Section>
      {picks.length > 0 && (
        <Section id="picks" title={t.picksTitle} tone="paper">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{picks.map((p) => <ProductCard key={p._id} p={p} c={c} d={d} />)}</div>
        </Section>
      )}
      <ReviewsSection reviews={reviews} c={c} locale={locale} title={c.home.reviewsTitle} />
      <section id="devis" className="section-y scroll-mt-20 bg-white" aria-labelledby="devis-title">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="devis-title" className="text-h2">{t.formTitle}</h2>
            <p className="text-lead mt-4">{t.formIntro}</p>
          </div>
          <div className="card p-6 md:p-8">
            <LeadForm type="quote" segment="pro" t={c.leadForm} products={products.map((p) => ({ _id: p._id, fullName: p.fullName }))} />
          </div>
        </div>
      </section>
    </>
  );
}
