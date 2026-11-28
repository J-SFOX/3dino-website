import { CmykStripe } from "@/components/brand/CmykStripe";
import { Logo } from "@/components/brand/Logo";
import { Link } from "@/i18n/navigation";
import { BRANDS } from "@/lib/business";
import { fill, type SiteContent } from "@/lib/content";
import type { PublicProduct } from "@/lib/convex-server";

type Settings = { email?: string; phone?: string; instagram?: string; tiktok?: string; facebook?: string; openingHours?: string; city: string };

/** Large footer: internal links to every money page (helps SEO and navigation). */
export function Footer({ c, products, settings }: { c: SiteContent; products: PublicProduct[]; settings: Settings }) {
  const col = "space-y-2.5 text-[0.9375rem]";
  const a = "text-white/75 hover:text-white";
  return (
    <footer className="bg-ink text-white">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-white/75">{c.footer.tagline}</p>
          <CmykStripe className="mt-6" />
          <ul className="mt-6 space-y-1 text-sm text-white/75">
            {settings.phone && <li><a className={a} href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></li>}
            {settings.email && <li><a className={a} href={`mailto:${settings.email}`}>{settings.email}</a></li>}
            <li>{settings.city}, Maroc</li>
            {settings.openingHours && <li>{settings.openingHours}</li>}
          </ul>
          <ul className="mt-4 flex gap-4 text-sm font-semibold">
            {settings.instagram && <li><a className={a} href={settings.instagram} rel="me noopener" target="_blank">Instagram</a></li>}
            {settings.tiktok && <li><a className={a} href={settings.tiktok} rel="me noopener" target="_blank">TikTok</a></li>}
            {settings.facebook && <li><a className={a} href={settings.facebook} rel="me noopener" target="_blank">Facebook</a></li>}
          </ul>
        </div>
        <nav aria-label={c.footer.shop}>
          <h2 className="mb-4 text-sm font-bold tracking-wide text-white uppercase">{c.footer.shop}</h2>
          <ul className={col}>
            <li><Link className={a} href="/imprimantes-3d">{c.footer.allPrinters}</Link></li>
            {BRANDS.map((b) => <li key={b.slug}><Link className={a} href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: b.slug } }}>{b.name}</Link></li>)}
            {products.slice(0, 6).map((p) => <li key={p._id}><Link className={a} href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }}>{p.fullName}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={c.footer.help}>
          <h2 className="mb-4 text-sm font-bold tracking-wide text-white uppercase">{c.footer.help}</h2>
          <ul className={col}>
            <li><Link className={a} href="/quelle-imprimante-3d-choisir">{c.nav.quiz}</Link></li>
            <li><Link className={a} href="/debuter-impression-3d">{c.nav.beginners}</Link></li>
            <li><Link className={a} href="/professionnels">{c.nav.pros}</Link></li>
            <li><Link className={a} href="/livraison-garantie">{c.delivery.h1}</Link></li>
            <li><Link className={a} href="/faq">{c.nav.faq}</Link></li>
          </ul>
        </nav>
        <nav aria-label={c.footer.company}>
          <h2 className="mb-4 text-sm font-bold tracking-wide text-white uppercase">{c.footer.company}</h2>
          <ul className={col}>
            <li><Link className={a} href="/a-propos">{c.about.h1.split(",")[0]}</Link></li>
            <li><Link className={a} href="/avis">{c.reviewsPage.h1}</Link></li>
            <li><Link className={a} href="/blog">{c.nav.blog}</Link></li>
            <li><Link className={a} href="/contact">{c.nav.contact}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>{fill(c.footer.rights, { year: new Date().getFullYear() })}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link className="hover:text-white" href="/mentions-legales">{c.footer.legalNotice}</Link></li>
            <li><Link className="hover:text-white" href="/cgv">{c.footer.terms}</Link></li>
            <li><Link className="hover:text-white" href="/confidentialite">{c.footer.privacy}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
