import { Badge } from "@/components/ui/Badge";
import { Link } from "@/i18n/navigation";
import type { SiteContent } from "@/lib/content";
import type { PublicProduct } from "@/lib/convex-server";
import { ArrowRightIcon } from "./Icons";
import { AvailabilityBadge, type Delivery, Price, ProductImage, StockHint } from "./ProductBits";

/** Catalog card. The whole card is one link (big touch target), the heading carries the name. */
export function ProductCard({ p, c, d, headingLevel = "h3", priority }: { p: PublicProduct; c: SiteContent; d: Delivery; headingLevel?: "h2" | "h3"; priority?: boolean }) {
  const H = headingLevel;
  return (
    <article className="group card relative flex flex-col overflow-hidden p-3 transition-shadow hover:shadow-soft">
      <ProductImage p={p} sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw" priority={priority} label={c.product.noPhoto} />
      <div className="flex flex-1 flex-col gap-3 p-3 pt-4">
        <div className="flex flex-wrap gap-1.5">
          <AvailabilityBadge p={p} c={c} d={d} />
          {p.multicolor && <Badge tone="info">{c.common.multicolor}</Badge>}
        </div>
        <div>
          <H className="text-lg leading-snug font-bold">
            <Link href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }} className="after:absolute after:inset-0 after:content-['']">
              {p.fullName}
            </Link>
          </H>
          <p className="mt-1 line-clamp-2 text-[0.9375rem] text-muted">{p.t.shortDescription}</p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <Price p={p} />
            <StockHint p={p} c={c} />
          </div>
          <span aria-hidden className="grid size-11 place-items-center rounded-full bg-paper text-ink transition-colors group-hover:bg-filament-600 group-hover:text-white">
            <ArrowRightIcon />
          </span>
        </div>
      </div>
    </article>
  );
}
