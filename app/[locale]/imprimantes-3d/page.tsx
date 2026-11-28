/** Catalog: "I know what I want" visitors land here (prices, stock, filters, comparison). */
import { Catalog, applyFilters, type CatalogFilters } from "@/components/site/Catalog";
import { Breadcrumbs, FaqSection, Guarantees, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getProducts } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/imprimantes-3d">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/imprimantes-3d", title: c.meta.catalogTitle, description: c.meta.catalogDescription });
}

export default async function CatalogPage({ params, searchParams }: PageProps<"/[locale]/imprimantes-3d">) {
  const { locale, c, d } = await setupPage(params);
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const filters: CatalogFilters = { stock: one(sp.stock), brand: one(sp.brand), level: one(sp.level) };
  const all = await getProducts(locale);
  const products = applyFilters(all, filters);

  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.product.breadcrumb }]} />
      <PageHero title={c.catalog.h1} lead={c.catalog.lead} />
      <div className="container-page pb-20">
        <Catalog products={products} all={all} c={c} d={d} filters={filters} basePath="/imprimantes-3d" />
      </div>
      <Guarantees c={c} />
      <FaqSection title={c.home.faqTitle} items={c.faq.slice(0, 5)} d={d} />
    </>
  );
}
