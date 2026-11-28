import { CategoryNav, PostGrid } from "@/components/blog/PostCard";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getBlogCategories, getBlogPosts } from "@/lib/convex-server";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/blog", title: c.meta.blogTitle, description: c.meta.blogDescription });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const { locale, c } = await setupPage(params);
  const [posts, categories] = await Promise.all([getBlogPosts(locale), getBlogCategories(locale)]);
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.blog }]} />
      <PageHero title={c.blog.h1} lead={c.blog.lead} />
      <div className="container-page pb-24">
        <CategoryNav categories={categories} label={c.blog.categories} allLabel={c.catalog.all} />
        <PostGrid posts={posts} c={c} locale={locale} />
      </div>
    </>
  );
}
