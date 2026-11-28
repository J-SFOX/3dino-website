import { Stars, Breadcrumbs, PageHero, ReviewCard } from "@/components/site/marketing";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { Locale } from "@/i18n/routing";
import { fill, getContent } from "@/lib/content";
import { getReviews, getReviewSummary } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/avis">) {
  const { locale } = await params;
  const c = getContent(locale);
  const { count } = await getReviewSummary();
  // An empty reviews page is thin content: keep it out of Google until real reviews exist.
  return buildMetadata({ locale: locale as Locale, href: "/avis", title: c.meta.reviewsTitle, description: c.meta.reviewsDescription, noindex: count === 0 });
}

export default async function ReviewsPage({ params }: PageProps<"/[locale]/avis">) {
  const { locale, c, whatsapp } = await setupPage(params);
  const [reviews, summary] = await Promise.all([getReviews({ limit: 60 }), getReviewSummary()]);
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.reviewsPage.h1 }]} />
      <PageHero title={c.reviewsPage.h1} lead={c.reviewsPage.lead}>
        {summary.count > 0 && (
          <p className="flex items-center gap-3 font-semibold"><Stars rating={Math.round(summary.average)} />{fill(c.reviewsPage.outOf, { avg: summary.average, count: summary.count })}</p>
        )}
      </PageHero>
      <div className="container-page pb-24">
        {reviews.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-muted">{c.reviewsPage.empty}</p>
            <div className="mt-6 flex justify-center"><WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement="reviews_empty" /></div>
          </div>
        ) : (
          <div className="columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {reviews.map((r) => <ReviewCard key={r._id} r={r} c={c} locale={locale} />)}
          </div>
        )}
      </div>
    </>
  );
}
