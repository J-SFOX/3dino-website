import { Breadcrumbs, PageHero } from "./marketing";
import type { SiteContent } from "@/lib/content";

/** Legal pages share one layout. Draft notice stays until the company details are filled in. */
export function LegalPage({ c, doc }: { c: SiteContent; doc: { h1: string; body: string[] } }) {
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: doc.h1 }]} />
      <PageHero title={doc.h1} />
      <div className="container-page max-w-3xl pb-24">
        <p className="mb-8 rounded-xl bg-order-50 p-4 text-sm font-semibold text-order">{c.legal.draftNotice}</p>
        <div className="space-y-5 text-[1.0625rem] leading-relaxed text-ink-soft">{doc.body.map((p) => <p key={p}>{p}</p>)}</div>
      </div>
    </>
  );
}
