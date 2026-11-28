import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { fill, type SiteContent } from "@/lib/content";
import type { BlogCard } from "@/lib/convex-server";
import { formatDate } from "@/lib/format";

export function PostCard({ p, c, locale, priority }: { p: BlogCard; c: SiteContent; locale: string; priority?: boolean }) {
  return (
    <article className="group card relative flex flex-col overflow-hidden transition-shadow hover:shadow-soft">
      <div className="relative aspect-[16/9] bg-paper">
        {p.coverUrl ? (
          <Image src={p.coverUrl} alt={p.coverImageAlt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw" priority={priority} className="object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 flex items-end bg-[linear-gradient(135deg,#ecf8fb_0%,#f6f7f9_60%,#fff4ed_100%)] p-5">
            <span className="flex h-1.5 w-16 overflow-hidden rounded-full"><span className="flex-1 bg-cmyk-c" /><span className="flex-1 bg-cmyk-m" /><span className="flex-1 bg-cmyk-y" /><span className="flex-1 bg-cmyk-k" /></span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {p.category && <p className="eyebrow text-xs">{p.category.name}</p>}
        <h2 className="mt-2 text-lg leading-snug font-bold">
          <Link href={{ pathname: "/blog/[slug]", params: { slug: p.slug } }} className="after:absolute after:inset-0 after:content-[''] group-hover:text-cyan-700">{p.title}</Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] text-muted">{p.excerpt}</p>
        <p className="mt-auto pt-4 text-sm text-muted">
          <time dateTime={new Date(p.publishAt).toISOString()}>{formatDate(p.publishAt, locale)}</time> · {fill(c.blog.readingTime, { n: p.readingMinutes })}
        </p>
      </div>
    </article>
  );
}

export function PostGrid({ posts, c, locale }: { posts: BlogCard[]; c: SiteContent; locale: string }) {
  if (posts.length === 0) return <p className="card p-10 text-center text-muted">{c.blog.empty}</p>;
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p, i) => <PostCard key={p._id} p={p} c={c} locale={locale} priority={i < 3} />)}</div>;
}

export function CategoryNav({ categories, active, label, allLabel }: { categories: { slug: string; name: string }[]; active?: string; label: string; allLabel: string }) {
  if (categories.length === 0) return null;
  const cls = (on: boolean) => `inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold ${on ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:ring-line-strong"}`;
  return (
    <nav aria-label={label} className="mb-10 flex flex-wrap gap-2">
      <Link href="/blog" className={cls(!active)}>{allLabel}</Link>
      {categories.map((cat) => (
        <Link key={cat.slug} href={{ pathname: "/blog/categorie/[category]", params: { category: cat.slug } }} className={cls(active === cat.slug)} aria-current={active === cat.slug ? "page" : undefined}>{cat.name}</Link>
      ))}
    </nav>
  );
}
