import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { fill, type SiteContent } from "@/lib/content";
import type { PublicProduct } from "@/lib/convex-server";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";

export type Delivery = { deliveryInStock: string; deliveryPreorder: string };

/** "En stock · 24–48h" / "Sur commande · 7–14 jours" badge. */
export function AvailabilityBadge({ p, c, d }: { p: Pick<PublicProduct, "availability">; c: SiteContent; d: Delivery }) {
  if (p.availability === "in_stock") return <Badge tone="stock" dot>{c.common.inStock} · {d.deliveryInStock}</Badge>;
  if (p.availability === "preorder") return <Badge tone="order" dot>{c.common.preorder} · {d.deliveryPreorder}</Badge>;
  return <Badge>{c.common.unavailable}</Badge>;
}

/** Honest scarcity: only shown when real stock is 1–2. */
export function StockHint({ p, c }: { p: Pick<PublicProduct, "availability" | "stockQty" | "restockEta">; c: SiteContent }) {
  if (p.availability === "in_stock" && p.stockQty <= 2) return <p className="text-sm font-semibold text-filament-700">{fill(c.common.onlyLeft, { n: p.stockQty })}</p>;
  if (p.availability !== "in_stock" && p.restockEta) return <p className="text-sm font-medium text-muted">{fill(c.common.nextArrival, { eta: p.restockEta })}</p>;
  return null;
}

export function Price({ p, size = "md" }: { p: { priceMad: number; compareAtPriceMad?: number }; size?: "md" | "lg" }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className={cn("font-extrabold tracking-tight text-ink", size === "lg" ? "text-3xl md:text-4xl" : "text-xl")}>{formatMad(p.priceMad)}</span>
      {p.compareAtPriceMad && p.compareAtPriceMad > p.priceMad && <s className="text-sm text-muted">{formatMad(p.compareAtPriceMad)}</s>}
    </p>
  );
}

/** Product photo, or a clean branded placeholder while real photos are not uploaded yet. */
export function ProductImage({ p, priority, sizes, className, label }: { p: Pick<PublicProduct, "imageUrls" | "fullName" | "brand" | "name">; priority?: boolean; sizes: string; className?: string; label?: string }) {
  const src = p.imageUrls[0];
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-card bg-paper", className)}>
      {src ? (
        <Image src={src} alt={p.fullName} fill sizes={sizes} priority={priority} className="object-contain p-4" />
      ) : (
        <div className="absolute inset-0 grid place-items-center p-6 text-center" role="img" aria-label={`${p.fullName}${label ? ` (${label})` : ""}`}>
          <svg viewBox="0 0 120 120" className="w-2/5 text-line-strong" aria-hidden>
            <rect x="14" y="10" width="92" height="100" rx="10" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="30" y="26" width="60" height="8" rx="4" fill="currentColor" />
            <path d="M60 34v18" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <rect x="34" y="82" width="52" height="6" rx="3" fill="#00a3e0" />
            <rect x="38" y="74" width="44" height="6" rx="3" fill="#e5007e" />
            <rect x="42" y="66" width="36" height="6" rx="3" fill="#ffd500" />
            <rect x="24" y="92" width="72" height="6" rx="3" fill="currentColor" />
          </svg>
          <div className="absolute inset-x-0 bottom-4">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{p.brand}</p>
            <p className="text-lg font-extrabold text-ink-soft">{p.name}</p>
          </div>
        </div>
      )}
    </div>
  );
}
