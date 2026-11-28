/** Quiz: SEO tool ("quelle imprimante 3d choisir") + lead magnet for unsure visitors. */
import { Quiz } from "@/components/quiz/Quiz";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getProducts } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/quelle-imprimante-3d-choisir">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/quelle-imprimante-3d-choisir", title: c.meta.quizTitle, description: c.meta.quizDescription });
}

export default async function QuizPage({ params }: PageProps<"/[locale]/quelle-imprimante-3d-choisir">) {
  const { locale, c, d, whatsapp } = await setupPage(params);
  const products = (await getProducts(locale)).map((p) => ({
    _id: p._id, slug: p.slug, fullName: p.fullName, brand: p.brand, name: p.name, priceMad: p.priceMad, compareAtPriceMad: p.compareAtPriceMad,
    level: p.level, multicolor: p.multicolor, buildSize: p.buildSize, availability: p.availability, imageUrls: p.imageUrls, shortDescription: p.t.shortDescription,
  }));
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.quiz }]} />
      <PageHero eyebrow={c.quiz.eyebrow} title={c.quiz.h1} lead={c.quiz.lead} />
      <div className="container-page pb-24"><Quiz products={products} c={c} d={d} whatsapp={whatsapp} /></div>
    </>
  );
}
