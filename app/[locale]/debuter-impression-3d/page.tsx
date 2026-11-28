/** Segment 1, "Je débute": reassurance, journey, beginner picks, glossary. One goal: quiz or WhatsApp. */
import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { ProductCard } from "@/components/site/ProductCard";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Breadcrumbs, FaqSection, FinalCta, Guarantees, PageHero, ReviewsSection, Steps, TrustBar } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getProducts, getReviews } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/debuter-impression-3d">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/debuter-impression-3d", title: c.meta.beginnersTitle, description: c.meta.beginnersDescription });
}

export default async function BeginnersPage({ params }: PageProps<"/[locale]/debuter-impression-3d">) {
  const { locale, c, d, whatsapp } = await setupPage(params);
  const b = c.beginners;
  const [products, reviews] = await Promise.all([getProducts(locale), getReviews({ segment: "beginner", limit: 3 })]);
  const picks = products.filter((p) => p.audiences.includes("beginner"));
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.beginners }]} />
      <PageHero eyebrow={b.eyebrow} title={b.h1} lead={b.lead}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/quelle-imprimante-3d-choisir" size="lg">{b.ctaQuiz}</ButtonLink>
          <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={b.ctaWhatsapp} placement="beginners_hero" variant="secondary" size="lg" />
        </div>
        <div className="mt-8 max-w-2xl"><TrustBar items={c.home.trust} /></div>
      </PageHero>
      <Section id="fears" title={b.fearsTitle} tone="paper">
        <div className="grid gap-5 md:grid-cols-2">
          {b.fears.map((f) => (
            <div key={f.q} className="card p-6">
              <h3 className="text-lg font-bold">{f.q}</h3>
              <p className="mt-2 text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </Section>
      <Steps id="journey" title={b.stepsTitle} steps={b.steps} />
      {picks.length > 0 && (
        <Section id="picks" title={b.picksTitle} intro={b.picksIntro} tone="paper">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{picks.map((p) => <ProductCard key={p._id} p={p} c={c} d={d} />)}</div>
        </Section>
      )}
      <ReviewsSection reviews={reviews} c={c} locale={locale} title={c.home.reviewsTitle} />
      <Section id="glossary" title={b.glossaryTitle}>
        <dl className="grid gap-4 md:grid-cols-2">
          {b.glossary.map((g) => (
            <div key={g.term} className="rounded-card bg-paper p-5">
              <dt className="font-bold">{g.term}</dt>
              <dd className="mt-1 text-muted">{g.def}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Guarantees c={c} />
      <FaqSection title={c.home.faqTitle} items={[c.faq[2], c.faq[0], c.faq[6], c.faq[4]]} d={d} />
      <FinalCta c={c} whatsapp={whatsapp} title={c.home.finalTitle} text={c.home.finalText} placement="beginners_final" />
    </>
  );
}
