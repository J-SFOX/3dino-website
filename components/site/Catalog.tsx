/**
 * Catalog grid + filters + comparison table. Filters are plain links with URL params (?stock=1&brand=…&level=…):
 * shareable, work without JavaScript, and the canonical URL stays the unfiltered page.
 */
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { BRANDS } from "@/lib/business";
import { fill, type SiteContent } from "@/lib/content";
import type { PublicProduct } from "@/lib/convex-server";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ProductCard } from "./ProductCard";
import type { Delivery } from "./ProductBits";

export type CatalogFilters = { stock?: string; brand?: string; level?: string };

export function applyFilters(products: PublicProduct[], f: CatalogFilters) {
  return products.filter(
    (p) =>
      (!f.stock || p.availability === "in_stock") &&
      (!f.brand || BRANDS.find((b) => b.slug === f.brand)?.name === p.brand) &&
      (!f.level || p.level === f.level),
  );
}

function FilterChip({ active, href, children }: { active: boolean; href: Parameters<typeof Link>[0]["href"]; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} aria-current={active ? "true" : undefined} className={cn("inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold", active ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:ring-line-strong")} rel="nofollow">
      {children}
    </Link>
  );
}

export function Catalog({ products, all, c, d, filters, basePath }: { products: PublicProduct[]; all: PublicProduct[]; c: SiteContent; d: Delivery; filters: CatalogFilters; basePath: "/imprimantes-3d" }) {
  const q = (patch: CatalogFilters) => {
    const next = { ...filters, ...patch };
    const query = Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Record<string, string>;
    return { pathname: basePath, query };
  };
  const levels = ["beginner", "intermediate", "pro"] as const;
  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-line pb-6" role="group" aria-label={c.catalog.filters}>
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip active={!filters.stock && !filters.brand && !filters.level} href={{ pathname: basePath }}>{c.catalog.all}</FilterChip>
          <FilterChip active={!!filters.stock} href={q({ stock: filters.stock ? undefined : "1" })}>{c.catalog.inStockOnly}</FilterChip>
          {BRANDS.map((b) => <FilterChip key={b.slug} active={filters.brand === b.slug} href={q({ brand: filters.brand === b.slug ? undefined : b.slug })}>{b.name}</FilterChip>)}
          {levels.map((l) => <FilterChip key={l} active={filters.level === l} href={q({ level: filters.level === l ? undefined : l })}>{c.common.levels[l]}</FilterChip>)}
        </div>
        <p className="text-sm text-muted" aria-live="polite">{fill(c.catalog.results, { n: products.length })}</p>
      </div>

      {products.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="text-muted">{c.catalog.empty}</p>
          <ButtonLink href={{ pathname: basePath }} variant="secondary" className="mt-4">{c.catalog.reset}</ButtonLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => <ProductCard key={p._id} p={p} c={c} d={d} headingLevel="h2" priority={i < 3} />)}
        </div>
      )}

      <aside className="mt-12 flex flex-col items-start justify-between gap-4 rounded-block bg-cyan-50 p-6 sm:flex-row sm:items-center md:p-8">
        <p className="text-lg font-bold text-ink">{c.catalog.quizBox}</p>
        <ButtonLink href="/quelle-imprimante-3d-choisir" variant="secondary">{c.catalog.quizBoxCta}</ButtonLink>
      </aside>

      {all.length > 1 && <CompareTable products={all} c={c} />}
    </div>
  );
}

export function CompareTable({ products, c }: { products: PublicProduct[]; c: SiteContent }) {
  const k = c.catalog.compareCols;
  return (
    <section className="mt-16" aria-labelledby="compare-title">
      <h2 id="compare-title" className="text-h3 mb-5">{c.catalog.compareTitle}</h2>
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[640px] text-left text-[0.9375rem]">
          <thead className="bg-paper text-sm text-muted">
            <tr>{[k.model, k.price, k.level, k.multicolor, k.size, k.availability].map((h) => <th key={h} scope="col" className="p-4 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-t border-line">
                <th scope="row" className="p-4 font-semibold"><Link href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }} className="hover:text-cyan-600 hover:underline">{p.fullName}</Link></th>
                <td className="p-4 font-semibold whitespace-nowrap">{formatMad(p.priceMad)}</td>
                <td className="p-4">{c.common.levels[p.level]}</td>
                <td className="p-4">{p.multicolor ? c.catalog.yes : c.catalog.no}</td>
                <td className="p-4">{c.common.sizes[p.buildSize]}</td>
                <td className="p-4">{p.availability === "in_stock" ? <Badge tone="stock" dot>{c.common.inStock}</Badge> : p.availability === "preorder" ? <Badge tone="order" dot>{c.common.preorder}</Badge> : <Badge>{c.common.unavailable}</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
