import { notFound } from "next/navigation";
import { PostGrid } from "@/components/blog/PostCard";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { fill, getContent } from "@/lib/content";
import { getBlogPosts, getBlogTag } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

type P = PageProps<"/[locale]/blog/tag/[tag]">;

/** Tag pages help navigation but are thin: noindex, follow (Google still follows links to the posts). */
export async function generateMetadata({ params }: P) {
  const { locale, tag } = await params;
  const t = await getBlogTag(tag, locale as Locale);
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: { pathname: "/blog/tag/[tag]", params: { tag } }, title: fill(c.blog.tag, { name: t?.name ?? tag }) + " | 3dino", description: c.meta.blogDescription, noindex: true });
}

export default async function TagPage({ params }: P) {
  const { locale, c } = await setupPage(params);
  const { tag } = await params;
  const t = await getBlogTag(tag, locale);
  if (!t) notFound();
  const posts = await getBlogPosts(locale, { tagSlug: tag });
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.blog, href: "/blog" }, { label: `#${t.name}` }]} />
      <PageHero title={fill(c.blog.tag, { name: t.name })} />
      <div className="container-page pb-24"><PostGrid posts={posts} c={c} locale={locale} /></div>
    </>
  );
}
