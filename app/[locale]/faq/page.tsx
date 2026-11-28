import { Accordion } from "@/components/ui/Accordion";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { fill, getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/faq", title: c.meta.faqTitle, description: c.meta.faqDescription });
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { c, d, whatsapp } = await setupPage(params);
  const v = { inStock: d.deliveryInStock, preorder: d.deliveryPreorder };
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.faq }]} />
      <PageHero title={c.faqPage.h1} lead={c.faqPage.lead} />
      <div className="container-page max-w-3xl pb-24">
        <Accordion items={c.faq.map((f) => ({ q: f.q, a: fill(f.a, v) }))} />
        <div className="mt-8"><WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement="faq" /></div>
      </div>
    </>
  );
}
