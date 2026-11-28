import { Section } from "@/components/ui/Section";
import { Breadcrumbs, FeatureCards, FinalCta, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/a-propos">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/a-propos", title: c.meta.aboutTitle, description: c.meta.aboutDescription });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/a-propos">) {
  const { c, whatsapp } = await setupPage(params);
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.about.h1.split(",")[0] }]} />
      <PageHero title={c.about.h1} lead={c.about.lead} />
      <div className="container-page max-w-3xl space-y-5 pb-16 text-[1.0625rem] leading-relaxed text-ink-soft">
        {c.about.body.map((p) => <p key={p}>{p}</p>)}
      </div>
      <Section id="values" title={c.about.valuesTitle} tone="paper"><FeatureCards items={c.about.values} cols={2} /></Section>
      <FinalCta c={c} whatsapp={whatsapp} title={c.home.finalTitle} text={c.home.finalText} placement="about_final" />
    </>
  );
}
