/** Blog article: Markdown body, cover, meta, tags, related posts, and a sales CTA (quiz + WhatsApp). */
import Image from "next/image";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/PostCard";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/site/marketing";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { fill, getContent } from "@/lib/content";
import { getBlogPost } from "@/lib/convex-server";
import { formatDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { setupPage } from "@/lib/page";
import { buildMetadata, localizedPath } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleLd } from "@/lib/jsonld";

type P = PageProps<"/[locale]/blog/[slug]">;

export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params;
  const post = await getBlogPost(locale as Locale, slug);
  if (!post) return { title: getContent(locale).notFound.h1, robots: { index: false } };
  const alternateUrls = Object.fromEntries(
    Object.entries(post.translations).map(([l, s]) => [l, localizedPath({ pathname: "/blog/[slug]", params: { slug: s! } }, l as Locale)]),
  ) as Partial<Record<Locale, string>>;
  const meta = buildMetadata({
    locale: locale as Locale,
    href: { pathname: "/blog/[slug]", params: { slug } },
    title: post.seoTitle || `${post.title} | 3dino`,
    description: post.seoDescription || post.excerpt,
    image: post.coverUrl ?? undefined,
    alternateUrls,
    type: "article",
  });
  if (post.canonicalUrl) meta.alternates = { ...meta.alternates, canonical: post.canonicalUrl };
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: new Date(post.publishAt).toISOString(), modifiedTime: new Date(post.updatedAt).toISOString() } };
}

export default async function BlogPostPage({ params }: P) {
  const { locale, c, whatsapp } = await setupPage(params);
  const { slug } = await params;
  const post = await getBlogPost(locale, slug);
  if (!post) notFound();
  const updated = post.updatedAt - post.publishAt > 24 * 3600_000;

  const path = localizedPath({ pathname: "/blog/[slug]", params: { slug } }, locale);
  return (
    <>
      <JsonLd data={articleLd({ title: post.title, excerpt: post.excerpt, publishAt: post.publishAt, updatedAt: post.updatedAt, author: post.author, coverUrl: post.coverUrl, locale, path })} />
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.blog, href: "/blog" }, ...(post.category ? [{ label: post.category.name, href: { pathname: "/blog/categorie/[category]" as const, params: { category: post.category.slug } } }] : []), { label: post.title }]} />
      <article className="pb-16">
        <header className="container-page max-w-3xl pt-8 pb-8 md:pt-12">
          {post.category && <p className="eyebrow">{post.category.name}</p>}
          <h1 className="text-display mt-3 !text-[2rem] sm:!text-5xl">{post.title}</h1>
          <p className="text-lead mt-5">{post.excerpt}</p>
          <p className="mt-6 text-sm text-muted">
            {fill(c.blog.by, { author: post.author })} · <time dateTime={new Date(post.publishAt).toISOString()}>{fill(c.blog.published, { date: formatDate(post.publishAt, locale) })}</time>
            {updated && <> · {fill(c.blog.updated, { date: formatDate(post.updatedAt, locale) })}</>} · {fill(c.blog.readingTime, { n: post.readingMinutes })}
          </p>
        </header>
        {post.coverUrl && (
          <div className="container-page max-w-4xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-block bg-paper">
              <Image src={post.coverUrl} alt={post.coverImageAlt ?? post.title} fill priority sizes="(min-width: 1024px) 900px, 92vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container-page max-w-3xl">
          <div className="prose-3dino mt-10" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }} />
          {post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label={c.blog.tags}>
              {post.tags.map((t) => (
                <li key={t.slug}><Link href={{ pathname: "/blog/tag/[tag]", params: { tag: t.slug } }} className="inline-flex min-h-9 items-center rounded-full bg-paper px-3 text-sm font-semibold text-ink-soft hover:bg-line">#{t.name}</Link></li>
              ))}
            </ul>
          )}
          <aside className="mt-12 rounded-block bg-ink p-6 text-white md:p-8">
            <p className="text-2xl font-bold text-white">{c.blog.ctaTitle}</p>
            <p className="mt-2 text-white/75">{c.blog.ctaText}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/quelle-imprimante-3d-choisir">{c.home.ctaSecondary}</ButtonLink>
              <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement="blog_post" />
            </div>
          </aside>
        </div>
      </article>
      {post.related.length > 0 && (
        <section className="section-y bg-paper" aria-labelledby="related-title">
          <div className="container-page">
            <h2 id="related-title" className="text-h2 mb-8">{c.blog.related}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{post.related.map((r) => <PostCard key={r._id} p={r} c={c} locale={locale} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
