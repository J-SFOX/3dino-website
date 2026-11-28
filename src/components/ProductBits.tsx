import { Link } from "react-router-dom";
import { BRAND, formatMad } from "../config";
import { fullProductName, type Availability, type Product } from "../lib/types";
import { PrinterIcon } from "./Icons";

export function AvailabilityBadge({ availability, className = "" }: { availability: Availability; className?: string }) {
  const styles: Record<Availability, string> = {
    in_stock: "bg-emerald-100 text-emerald-800",
    preorder: "bg-amber-100 text-amber-800",
    unavailable: "bg-stone-200 text-stone-600",
  };
  const labels: Record<Availability, string> = {
    in_stock: `En stock · ${BRAND.deliveryInStock}`,
    preorder: `Sur commande · ${BRAND.deliveryPreorder}`,
    unavailable: "Indisponible",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${styles[availability]} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[availability]}
    </span>
  );
}

export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  const src = product.imageUrls[0];
  if (src) {
    return <img src={src} alt={fullProductName(product)} className={`h-full w-full object-contain ${className}`} loading="lazy" />;
  }
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-50 to-stone-100 text-brand-700 ${className}`}>
      <PrinterIcon />
      <span className="text-xs font-medium text-stone-500">Photo bientôt disponible</span>
    </div>
  );
}

export function Price({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className={`font-extrabold text-stone-900 ${size === "lg" ? "text-3xl" : "text-xl"}`}>
        {formatMad(product.priceMad)}
      </span>
      {product.compareAtPriceMad && product.compareAtPriceMad > product.priceMad && (
        <span className="text-sm text-stone-400 line-through">{formatMad(product.compareAtPriceMad)}</span>
      )}
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/imprimantes/${product.slug}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden bg-white p-4">
        <ProductImage product={product} className="transition group-hover:scale-[1.02]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 border-t border-stone-100 p-5">
        <AvailabilityBadge availability={product.availability} className="self-start" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{product.brand}</p>
          <h3 className="text-lg font-bold text-stone-900">
            {product.name} <span className="font-medium text-stone-500">{product.version}</span>
          </h3>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <Price product={product} />
          <span className="text-sm font-semibold text-brand-700 group-hover:underline">Voir →</span>
        </div>
      </div>
    </Link>
  );
}

export function ProductGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card h-96 animate-pulse bg-stone-100" />
      ))}
    </div>
  );
}
