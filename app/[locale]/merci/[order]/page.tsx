/** Thank-you page: reassures, explains next steps, and asks for a WhatsApp confirmation (cuts refusals). Not indexed. */
import type { Metadata } from "next";
import { ConvexHttpClient } from "convex/browser";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/site/Icons";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { api } from "@/convex/_generated/api";
import { fill, getContent } from "@/lib/content";
import { formatMad } from "@/lib/format";
import { setupPage } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[locale]/merci/[order]">): Promise<Metadata> {
  const { locale } = await params;
  return { title: getContent(locale).thankYou.metaTitle, robots: { index: false, follow: false } };
}

export default async function ThankYouPage({ params }: PageProps<"/[locale]/merci/[order]">) {
  const { c, whatsapp } = await setupPage(params);
  const { order } = await params;
  // Fresh read (never cached): the order was just created.
  const summary = await new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!).query(api.orders.getPublicSummary, { orderNumber: decodeURIComponent(order) }).catch(() => null);
  const t = c.thankYou;

  return (
    <section className="section-y bg-paper">
      <div className="container-page max-w-2xl">
        <div className="card p-6 text-center md:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-stock-50 text-stock"><CheckIcon className="size-7" /></span>
          <h1 className="text-h2 mt-5">{t.h1}</h1>
          {summary ? (
            <>
              <p className="mt-3 font-semibold text-ink-soft">{fill(t.number, { order: summary.orderNumber })} · {summary.productName} · {formatMad(summary.priceMad)}</p>
              <p className="mt-4 text-muted">{t.next}</p>
              {summary.fulfillment === "preorder" && <p className="mt-2 text-muted">{t.preorder}</p>}
              <div className="mt-8 rounded-card bg-cyan-50 p-5 text-left">
                <p className="font-bold text-ink">{t.confirmTitle}</p>
                <p className="mt-1 text-sm text-ink-soft">{t.confirmText}</p>
                <WhatsAppButton number={whatsapp} message={fill(t.confirmMessage, { product: summary.productName, order: summary.orderNumber })} label={t.confirmCta} placement="thank_you" size="lg" className="mt-4 w-full" />
              </div>
            </>
          ) : (
            <p className="mt-4 text-muted">{t.notFound}</p>
          )}
          <ol className="mt-8 grid gap-3 text-left sm:grid-cols-2">
            {t.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm font-semibold">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs text-white">{i + 1}</span>{s}
              </li>
            ))}
          </ol>
          <ButtonLink href="/" variant="ghost" className="mt-6">{t.back}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
