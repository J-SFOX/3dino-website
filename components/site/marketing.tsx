/** Reusable marketing blocks (server components). Copy comes from lib/content; data from Convex. */
import Image from "next/image";
import type { ReactNode } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Link } from "@/i18n/navigation";
import { fill, type SiteContent } from "@/lib/content";
import type { getReviews } from "@/lib/convex-server";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { getLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Locale } from "@/i18n/routing";
import { breadcrumbLd } from "@/lib/jsonld";
import { localizedPath, type Href } from "@/lib/seo";
import { ArrowRightIcon, BuildingIcon, CashIcon, ChatIcon, CheckIcon, GraduationIcon, ShieldIcon, SparkIcon, StarIcon, TargetIcon, TruckIcon, WrenchIcon } from "./Icons";
import { WhatsAppButton } from "./WhatsAppButton";
import type { Delivery } from "./ProductBits";

const ICONS = { truck: TruckIcon, wrench: WrenchIcon, cash: CashIcon, chat: ChatIcon } as const;
const vars = (d: Delivery) => ({ inStock: d.deliveryInStock, preorder: d.deliveryPreorder });

/** 4 short reassurance points under the hero. */
export function TrustBar({ items, tone = "light" }: { items: string[]; tone?: "light" | "dark" }) {
  return (
    <ul className={cn("grid gap-x-6 gap-y-3 sm:grid-cols-2", tone === "dark" ? "text-white/85" : "text-ink-soft")}>
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2.5 text-[0.9375rem] font-medium">
          <CheckIcon className={cn("mt-0.5 size-5 shrink-0", tone === "dark" ? "text-cyan-100" : "text-stock")} />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** The 3 audience "doors": every visitor finds their path in seconds. */
export function SegmentDoors({ c, d }: { c: SiteContent; d: Delivery }) {
  const meta = {
    beginner: { icon: GraduationIcon, href: "/debuter-impression-3d" as const, accent: "bg-cyan-50 text-cyan-700" },
    maker: { icon: TargetIcon, href: "/imprimantes-3d" as const, accent: "bg-filament-50 text-filament-700" },
    pro: { icon: BuildingIcon, href: "/professionnels" as const, accent: "bg-paper text-ink" },
  };
  return (
    <Section id="segments" eyebrow={c.home.segmentsEyebrow} title={c.home.segmentsTitle} tone="paper">
      <div className="grid gap-5 md:grid-cols-3">
        {c.home.segments.map((s) => {
          const m = meta[s.key as keyof typeof meta];
          const Icon = m.icon;
          return (
            <article key={s.key} className="card group relative flex flex-col p-6 transition-shadow hover:shadow-soft md:p-8">
              <span className={cn("grid size-12 place-items-center rounded-2xl", m.accent)}><Icon /></span>
              <h3 className="text-h3 mt-5">
                <Link href={m.href} className="after:absolute after:inset-0 after:content-['']">{s.title}</Link>
              </h3>
              <p className="mt-2 text-muted">{s.text}</p>
              <ul className="mt-5 space-y-2 text-[0.9375rem]">
                {s.points.map((pt) => (
                  <li key={pt} className="flex gap-2"><CheckIcon className="mt-0.5 size-5 shrink-0 text-stock" />{fill(pt, vars(d))}</li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 pt-2 font-semibold text-ink group-hover:text-filament-700">
                {s.cta} <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

export function WhyGrid({ c, d }: { c: SiteContent; d: Delivery }) {
  return (
    <Section id="why" eyebrow={c.home.whyEyebrow} title={c.home.whyTitle}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {c.home.why.map((w) => {
          const Icon = ICONS[w.icon as keyof typeof ICONS];
          return (
            <div key={w.title} className="rounded-card bg-paper p-6">
              <Icon className="size-7 text-filament-500" />
              <h3 className="mt-4 text-lg font-bold">{w.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-muted">{fill(w.text, vars(d))}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export function Steps({ eyebrow, title, steps, tone = "white", id }: { eyebrow?: string; title: string; steps: { title: string; text: string }[]; tone?: "white" | "paper" | "ink"; id: string }) {
  const dark = tone === "ink";
  return (
    <Section id={id} eyebrow={eyebrow} title={title} tone={tone}>
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <span className={cn("grid size-11 place-items-center rounded-full text-lg font-extrabold", dark ? "bg-white text-ink" : "bg-ink text-white")}>{i + 1}</span>
            <h3 className={cn("mt-4 text-lg font-bold", dark && "text-white")}>{s.title}</h3>
            <p className={cn("mt-1.5 text-[0.9375rem]", dark ? "text-white/75" : "text-muted")}>{s.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Guarantees({ c, tone = "paper" }: { c: SiteContent; tone?: "white" | "paper" }) {
  const icons = [CashIcon, SparkIcon, ShieldIcon, WrenchIcon];
  return (
    <Section id="guarantees" title={c.guarantees.title} tone={tone}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {c.guarantees.items.map((g, i) => {
          const Icon = icons[i];
          return (
            <div key={g.title} className="card flex gap-4 p-5">
              <Icon className="size-6 shrink-0 text-cyan-600" />
              <div>
                <h3 className="font-bold">{g.title}</h3>
                <p className="mt-1 text-sm text-muted">{g.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export function FeatureCards({ items, cols = 4 }: { items: { title: string; text: string }[]; cols?: 2 | 4 }) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2", cols === 4 && "lg:grid-cols-4")}>
      {items.map((u) => (
        <div key={u.title} className="card p-6">
          <h3 className="text-lg font-bold">{u.title}</h3>
          <p className="mt-2 text-[0.9375rem] text-muted">{u.text}</p>
        </div>
      ))}
    </div>
  );
}

type Review = Awaited<ReturnType<typeof getReviews>>[number];

export function Stars({ rating, label }: { rating: number; label?: string }) {
  return (
    <span className="inline-flex text-filament-500" role="img" aria-label={label ?? `${rating}/5`}>
      {Array.from({ length: 5 }, (_, i) => <StarIcon key={i} className={cn("size-4", i >= rating && "text-line-strong")} />)}
    </span>
  );
}

export function ReviewCard({ r, c, locale }: { r: Review; c: SiteContent; locale: string }) {
  const source = c.reviewsPage.sources[r.source];
  return (
    <figure className="card flex h-full flex-col p-6">
      <Stars rating={r.rating} />
      {r.text && <blockquote className="mt-3 flex-1 text-ink-soft">“{r.text}”</blockquote>}
      {r.mediaUrls[0] && (
        <div className="relative mt-4 aspect-[4/5] overflow-hidden rounded-xl bg-paper">
          <Image src={r.mediaUrls[0]} alt={`${c.reviewsPage.verified} ${r.authorName}`} fill sizes="(min-width: 768px) 360px, 90vw" className="object-cover object-top" />
        </div>
      )}
      <figcaption className="mt-4 text-sm">
        <span className="font-bold text-ink">{r.authorName}</span>
        {r.city && <span className="text-muted"> · {r.city}</span>}
        <span className="block text-muted">
          {c.reviewsPage.verified} {source && `· ${source}`} · {formatDate(r.reviewDate, locale)}
        </span>
      </figcaption>
    </figure>
  );
}

/** Hidden entirely when there is no published review (no fake proof, no empty block). */
export function ReviewsSection({ reviews, c, locale, title, eyebrow, cta }: { reviews: Review[]; c: SiteContent; locale: string; title: string; eyebrow?: string; cta?: ReactNode }) {
  if (reviews.length === 0) return null;
  return (
    <Section id="reviews" eyebrow={eyebrow} title={title}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => <ReviewCard key={r._id} r={r} c={c} locale={locale} />)}
      </div>
      {cta && <div className="mt-8">{cta}</div>}
    </Section>
  );
}

export function FaqSection({ title, items, d, id = "faq", tone = "white", more }: { title: string; items: { q: string; a: string }[]; d: Delivery; id?: string; tone?: "white" | "paper"; more?: ReactNode }) {
  return (
    <Section id={id} title={title} tone={tone}>
      <div className="max-w-3xl">
        <Accordion items={items.map((f) => ({ q: f.q, a: fill(f.a, vars(d)) }))} />
        {more && <div className="mt-6">{more}</div>}
      </div>
    </Section>
  );
}

/** Closing block: one clear next step (WhatsApp advice + catalog). */
export function FinalCta({ c, whatsapp, title, text, placement }: { c: SiteContent; whatsapp: string; title: string; text: string; placement: string }) {
  return (
    <section className="section-y bg-ink text-white">
      <div className="container-page flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-h2 text-white">{title}</h2>
          <p className="text-lead mt-3 text-white/75">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement={placement} size="lg" />
          <ButtonLink href="/imprimantes-3d" variant="light" size="lg">{c.nav.cta}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export type Crumb = { label: string; href?: Parameters<typeof Link>[0]["href"] };

/** Visible breadcrumbs + BreadcrumbList structured data (current page = last item, no link). */
export async function Breadcrumbs({ items }: { items: Crumb[] }) {
  const locale = (await getLocale()) as Locale;
  const ld = breadcrumbLd(
    items.map((it) => ({
      name: it.label,
      url: it.href ? localizedPath(it.href as Href, locale) : "",
    })).filter((x) => x.url),
  );
  return (
    <>
    <JsonLd data={ld} />
    <nav aria-label="Breadcrumb" className="container-page pt-6 text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-muted">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? <Link href={it.href} className="hover:text-ink hover:underline">{it.label}</Link> : <span aria-current="page" className="font-medium text-ink-soft">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
    </>
  );
}

/** Simple page header for content pages (one h1 per page). */
export function PageHero({ eyebrow, title, lead, children, tone = "white" }: { eyebrow?: string; title: string; lead?: string; children?: ReactNode; tone?: "white" | "paper" }) {
  return (
    <header className={cn("pt-8 pb-12 md:pt-12 md:pb-16", tone === "paper" ? "bg-paper" : "bg-white")}>
      <div className="container-page max-w-4xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-display">{title}</h1>
        {lead && <p className="text-lead mt-5 max-w-3xl">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}
