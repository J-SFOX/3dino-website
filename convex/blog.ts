/**
 * Blog: public reads + admin CRUD + the automation entry point.
 *
 * Visibility rule (isLive): status "published", or "scheduled" with publishAt <= now.
 * Public queries take `now` (rounded by the caller) so results stay cacheable.
 *
 * AUTOMATION (not built yet): a future daily generator calls `internal.blog.upsertPost` with
 *   { locale, slug, title, excerpt, content (Markdown), categorySlug, tagSlugs, seoTitle?, seoDescription?,
 *     status: "draft" | "scheduled" | "published", publishAt, source: "automation", sourceRef, author }
 * - Same sourceRef or same (locale, slug) → the existing post is updated (no duplicates).
 * - Unknown tags are created automatically; the category must exist.
 * Expose it later through an authenticated HTTP action (convex/http.ts) or `npx convex run`.
 */
import { ConvexError, v, type Infer } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { requireAdmin } from "./lib";
import { locale, postSource, postStatus } from "./schema";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isLive(p: Pick<Doc<"blogPosts">, "status" | "publishAt">, now: number) {
  return p.status === "published" || (p.status === "scheduled" && p.publishAt <= now);
}

export function readingMinutes(markdown: string) {
  const words = markdown.replace(/[#>*_`\-[\]()!]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

async function coverUrl(ctx: QueryCtx, p: Doc<"blogPosts">) {
  return p.coverImageId ? await ctx.storage.getUrl(p.coverImageId) : null;
}

/** Card shape for lists. */
async function toCard(ctx: QueryCtx, p: Doc<"blogPosts">, loc: "fr" | "en") {
  const category = p.categoryId ? await ctx.db.get(p.categoryId) : null;
  return {
    _id: p._id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    publishAt: p.publishAt,
    readingMinutes: p.readingMinutes,
    coverUrl: await coverUrl(ctx, p),
    coverImageAlt: p.coverImageAlt ?? p.title,
    category: category ? { slug: category.slug, name: (category.i18n[loc] ?? category.i18n.fr).name } : null,
  };
}

/** Live posts for one language, newest first. */
async function livePosts(ctx: QueryCtx, loc: "fr" | "en", now: number) {
  const [published, scheduled] = await Promise.all([
    ctx.db.query("blogPosts").withIndex("by_locale_status_publishAt", (q) => q.eq("locale", loc).eq("status", "published")).order("desc").take(500),
    ctx.db.query("blogPosts").withIndex("by_locale_status_publishAt", (q) => q.eq("locale", loc).eq("status", "scheduled").lte("publishAt", now)).order("desc").take(500),
  ]);
  return [...published, ...scheduled].sort((a, b) => b.publishAt - a.publishAt);
}

// ---------- Public ----------

export const listPublished = query({
  args: { locale, now: v.number(), categorySlug: v.optional(v.string()), tagSlug: v.optional(v.string()), limit: v.optional(v.number()) },
  handler: async (ctx, { locale: loc, now, categorySlug, tagSlug, limit }) => {
    let posts = await livePosts(ctx, loc, now);
    if (categorySlug) {
      const cat = await ctx.db.query("blogCategories").withIndex("by_slug", (q) => q.eq("slug", categorySlug)).unique();
      posts = cat ? posts.filter((p) => p.categoryId === cat._id) : [];
    }
    if (tagSlug) {
      const tag = await ctx.db.query("blogTags").withIndex("by_slug", (q) => q.eq("slug", tagSlug)).unique();
      posts = tag ? posts.filter((p) => p.tagIds.includes(tag._id)) : [];
    }
    return Promise.all(posts.slice(0, limit ?? 60).map((p) => toCard(ctx, p, loc)));
  },
});

export const getBySlug = query({
  args: { locale, slug: v.string(), now: v.number() },
  handler: async (ctx, { locale: loc, slug, now }) => {
    const p = await ctx.db.query("blogPosts").withIndex("by_locale_slug", (q) => q.eq("locale", loc).eq("slug", slug)).unique();
    if (!p || !isLive(p, now)) return null;
    const category = p.categoryId ? await ctx.db.get(p.categoryId) : null;
    const tags = (await Promise.all(p.tagIds.map((id) => ctx.db.get(id)))).filter((t): t is Doc<"blogTags"> => !!t);
    const siblings = await ctx.db.query("blogPosts").withIndex("by_translationKey", (q) => q.eq("translationKey", p.translationKey)).collect();
    const translations: Partial<Record<"fr" | "en", string>> = {};
    for (const s of siblings) if (isLive(s, now)) translations[s.locale] = s.slug;
    const related = (await livePosts(ctx, loc, now)).filter((x) => x._id !== p._id && (x.categoryId === p.categoryId || x.tagIds.some((t) => p.tagIds.includes(t)))).slice(0, 3);
    return {
      ...p,
      coverUrl: await coverUrl(ctx, p),
      category: category ? { slug: category.slug, name: (category.i18n[loc] ?? category.i18n.fr).name } : null,
      tags: tags.map((t) => ({ slug: t.slug, name: (t.i18n[loc] ?? t.i18n.fr).name })),
      translations,
      related: await Promise.all(related.map((r) => toCard(ctx, r, loc))),
    };
  },
});

export const getCategory = query({
  args: { slug: v.string(), locale },
  handler: async (ctx, { slug, locale: loc }) => {
    const c = await ctx.db.query("blogCategories").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    return c ? { slug: c.slug, ...(c.i18n[loc] ?? c.i18n.fr) } : null;
  },
});

export const getTag = query({
  args: { slug: v.string(), locale },
  handler: async (ctx, { slug, locale: loc }) => {
    const t = await ctx.db.query("blogTags").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    return t ? { slug: t.slug, ...(t.i18n[loc] ?? t.i18n.fr) } : null;
  },
});

/** Categories that have at least one live post in this language (for the blog nav). */
export const listCategories = query({
  args: { locale, now: v.number() },
  handler: async (ctx, { locale: loc, now }) => {
    const posts = await livePosts(ctx, loc, now);
    const used = new Set(posts.map((p) => p.categoryId).filter(Boolean));
    const cats = await ctx.db.query("blogCategories").collect();
    return cats.filter((c) => used.has(c._id)).sort((a, b) => a.sortOrder - b.sortOrder).map((c) => ({ slug: c.slug, name: (c.i18n[loc] ?? c.i18n.fr).name }));
  },
});

/** Every live post (both languages) for the sitemap, with its translation slugs. */
export const sitemapEntries = query({
  args: { now: v.number() },
  handler: async (ctx, { now }) => {
    const all = [...(await livePosts(ctx, "fr", now)), ...(await livePosts(ctx, "en", now))];
    const byKey = new Map<string, Partial<Record<"fr" | "en", string>>>();
    for (const p of all) byKey.set(p.translationKey, { ...byKey.get(p.translationKey), [p.locale]: p.slug });
    const cats = await ctx.db.query("blogCategories").collect();
    const usedCats = new Set(all.map((p) => p.categoryId));
    return {
      posts: all.map((p) => ({ locale: p.locale, slug: p.slug, updatedAt: p.updatedAt, translations: byKey.get(p.translationKey) ?? {} })),
      categories: cats.filter((c) => usedCats.has(c._id)).map((c) => ({ slug: c.slug, hasEnglish: Boolean(c.i18n.en) })),
    };
  },
});

// ---------- Write path shared by admin and automation ----------

const postInput = {
  locale,
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  content: v.string(),
  categorySlug: v.optional(v.string()),
  tagSlugs: v.optional(v.array(v.string())),
  translationKey: v.optional(v.string()),
  coverImageId: v.optional(v.id("_storage")),
  coverImageAlt: v.optional(v.string()),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
  canonicalUrl: v.optional(v.string()),
  status: postStatus,
  publishAt: v.number(),
  source: postSource,
  sourceRef: v.optional(v.string()),
  author: v.string(),
};

const postInputValidator = v.object(postInput);
type PostInput = Infer<typeof postInputValidator>;

/**
 * mode "upsert" (automation, seed): same sourceRef or same (locale, slug) updates the existing post.
 * mode "admin": with an id → edit that post; without an id → create, and refuse a slug already in use.
 */
export async function savePost(ctx: MutationCtx, input: PostInput, id?: Id<"blogPosts">, mode: "upsert" | "admin" = "upsert") {
  const slug = input.slug.trim().toLowerCase();
  if (!SLUG_RE.test(slug)) throw new ConvexError(`Slug invalide « ${input.slug} » : a-z, 0-9 et tirets uniquement.`);
  if (!input.title.trim()) throw new ConvexError("Le titre est obligatoire.");

  let categoryId: Id<"blogCategories"> | undefined;
  if (input.categorySlug) {
    const cat = await ctx.db.query("blogCategories").withIndex("by_slug", (q) => q.eq("slug", input.categorySlug!)).unique();
    if (!cat) throw new ConvexError(`Catégorie inconnue : ${input.categorySlug}`);
    categoryId = cat._id;
  }
  const tagIds: Id<"blogTags">[] = [];
  for (const raw of input.tagSlugs ?? []) {
    const tagSlug = raw.trim().toLowerCase();
    if (!SLUG_RE.test(tagSlug)) continue;
    const tag = await ctx.db.query("blogTags").withIndex("by_slug", (q) => q.eq("slug", tagSlug)).unique();
    const name = tagSlug.replace(/-/g, " ");
    tagIds.push(tag?._id ?? (await ctx.db.insert("blogTags", { slug: tagSlug, i18n: { fr: { name }, en: { name } } })));
  }

  // Find the post to update: explicit id → same sourceRef → same (locale, slug).
  let existing = id ? await ctx.db.get(id) : null;
  if (!existing && input.sourceRef) existing = await ctx.db.query("blogPosts").withIndex("by_sourceRef", (q) => q.eq("sourceRef", input.sourceRef)).first();
  if (!existing && mode === "upsert") existing = await ctx.db.query("blogPosts").withIndex("by_locale_slug", (q) => q.eq("locale", input.locale).eq("slug", slug)).unique();
  const clash = await ctx.db.query("blogPosts").withIndex("by_locale_slug", (q) => q.eq("locale", input.locale).eq("slug", slug)).unique();
  if (clash && clash._id !== existing?._id) throw new ConvexError("Un autre article utilise déjà ce slug dans cette langue.");

  const doc = {
    locale: input.locale,
    translationKey: input.translationKey?.trim() || existing?.translationKey || slug,
    slug,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content,
    coverImageId: input.coverImageId,
    coverImageAlt: input.coverImageAlt?.trim() || undefined,
    categoryId,
    tagIds,
    seoTitle: input.seoTitle?.trim() || undefined,
    seoDescription: input.seoDescription?.trim() || undefined,
    canonicalUrl: input.canonicalUrl?.trim() || undefined,
    status: input.status,
    publishAt: input.publishAt,
    updatedAt: Date.now(),
    source: input.source,
    sourceRef: input.sourceRef,
    author: input.author.trim() || "3dino",
    readingMinutes: readingMinutes(input.content),
  };
  if (existing) {
    if (existing.coverImageId && existing.coverImageId !== doc.coverImageId) await ctx.storage.delete(existing.coverImageId);
    await ctx.db.replace(existing._id, doc);
    return existing._id;
  }
  return ctx.db.insert("blogPosts", doc);
}

/** Automation entry point (internal: callable from the CLI, crons, actions; never from browsers). */
export const upsertPost = internalMutation({ args: postInput, handler: (ctx, input) => savePost(ctx, input) });

// ---------- Admin ----------

export const adminList = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const posts = await ctx.db.query("blogPosts").order("desc").take(500);
    const cats = await ctx.db.query("blogCategories").collect();
    const tags = await ctx.db.query("blogTags").collect();
    return {
      posts: await Promise.all(
        posts.map(async (p) => ({
          ...p,
          coverUrl: await coverUrl(ctx, p),
          categorySlug: cats.find((c) => c._id === p.categoryId)?.slug,
          tagSlugs: p.tagIds.map((id) => tags.find((t) => t._id === id)?.slug).filter((s): s is string => !!s),
        })),
      ),
      categories: cats.sort((a, b) => a.sortOrder - b.sortOrder),
      tags,
    };
  },
});

export const adminSave = mutation({
  args: { token: v.string(), id: v.optional(v.id("blogPosts")), post: v.object(postInput) },
  handler: async (ctx, { token, id, post }) => {
    await requireAdmin(ctx, token);
    return savePost(ctx, post, id, "admin");
  },
});

export const adminDelete = mutation({
  args: { token: v.string(), id: v.id("blogPosts") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    const p = await ctx.db.get(id);
    if (!p) return;
    if (p.coverImageId) await ctx.storage.delete(p.coverImageId);
    await ctx.db.delete(id);
  },
});

const taxonomy = v.object({ name: v.string(), description: v.optional(v.string()), seoTitle: v.optional(v.string()), seoDescription: v.optional(v.string()) });

export const adminSaveCategory = mutation({
  args: { token: v.string(), id: v.optional(v.id("blogCategories")), slug: v.string(), sortOrder: v.number(), i18n: v.object({ fr: taxonomy, en: v.optional(taxonomy) }) },
  handler: async (ctx, { token, id, slug, sortOrder, i18n }) => {
    await requireAdmin(ctx, token);
    if (!SLUG_RE.test(slug)) throw new ConvexError("Slug invalide.");
    const clash = await ctx.db.query("blogCategories").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    if (clash && clash._id !== id) throw new ConvexError("Ce slug de catégorie existe déjà.");
    if (id) return void (await ctx.db.patch(id, { slug, sortOrder, i18n }));
    await ctx.db.insert("blogCategories", { slug, sortOrder, i18n });
  },
});
