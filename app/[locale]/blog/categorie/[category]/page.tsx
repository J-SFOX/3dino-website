import { notFound } from "next/navigation";
import { CategoryNav, PostGrid } from "@/components/blog/PostCard";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getBlogCategories, getBlogCategory, getBlogPosts } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

type P = PageProps<"/[locale]/blog/categorie/[category]">;

export async function generateMetadata({ params }: P) {
  const { locale, category } = await params;
  const c = getContent(locale);
  const cat = await getBlogCategory(category, locale as Locale);
  if (!cat) return { robots: { index: false } };
  const posts = await getBlogPosts(locale as Locale, { categorySlug: category });
  return buildMetadata({
    locale: locale as Locale,
    href: { pathname: "/blog/categorie/[category]", params: { category } },
    title: cat.seoTitle || `${cat.name} | Blog 3dino`,
    description: cat.seoDescription || cat.description || c.meta.blogDescription,
    noindex: posts.length === 0,
  });
}

export default async function CategoryPage({ params }: P) {
  const { locale, c } = await setupPage(params);
  const { category } = await params;
  const cat = await getBlogCategory(category, locale);
  if (!cat) notFound();
  const [posts, categories] = await Promise.all([getBlogPosts(locale, { categorySlug: category }), getBlogCategories(locale)]);
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.blog, href: "/blog" }, { label: cat.name }]} />
      <PageHero eyebrow={c.nav.blog} title={cat.name} lead={cat.description} />
      <div className="container-page pb-24">
        <CategoryNav categories={categories} active={category} label={c.blog.categories} allLabel={c.catalog.all} />
        <PostGrid posts={posts} c={c} locale={locale} />
      </div>
    </>
  );
}
