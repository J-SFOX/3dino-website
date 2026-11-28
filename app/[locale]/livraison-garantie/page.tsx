import { Breadcrumbs, Guarantees, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { fill, getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/livraison-garantie">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/livraison-garantie", title: c.meta.deliveryTitle, description: c.meta.deliveryDescription });
}

export default async function DeliveryPage({ params }: PageProps<"/[locale]/livraison-garantie">) {
  const { c, d } = await setupPage(params);
  const v = { inStock: d.deliveryInStock, preorder: d.deliveryPreorder };
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.delivery.h1 }]} />
      <PageHero title={c.delivery.h1} lead={c.delivery.lead} />
      <div className="container-page max-w-3xl space-y-10 pb-20">
        {c.delivery.sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-h3">{s.title}</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-soft">{fill(s.body, v)}</p>
          </section>
        ))}
      </div>
      <Guarantees c={c} />
    </>
  );
}
