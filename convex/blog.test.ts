import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import { newTest } from "./test.setup";

const NOW = Date.UTC(2026, 10, 28, 12, 0);
const HOUR = 3600_000;

const post = (o: Record<string, unknown> = {}) => ({
  locale: "fr" as const,
  slug: "choisir-imprimante-3d",
  title: "Comment choisir son imprimante 3D",
  excerpt: "Le guide",
  content: "## Intro\n\n" + "mot ".repeat(450),
  categorySlug: "guides",
  tagSlugs: ["debutant", "bambu-lab"],
  status: "published" as const,
  publishAt: NOW - HOUR,
  source: "automation" as const,
  author: "3dino",
  ...o,
});

async function setup() {
  const t = newTest();
  await t.mutation(internal.seed.blogCategories, {});
  return t;
}

test("published post is listed and readable by slug with category, tags and reading time", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post());
  const list = await t.query(api.blog.listPublished, { locale: "fr", now: NOW });
  expect(list.map((p) => p.slug)).toEqual(["choisir-imprimante-3d"]);
  const p = await t.query(api.blog.getBySlug, { locale: "fr", slug: "choisir-imprimante-3d", now: NOW });
  expect(p?.category?.slug).toBe("guides");
  expect(p?.tags.map((x) => x.slug).sort()).toEqual(["bambu-lab", "debutant"]);
  expect(p?.readingMinutes).toBe(3); // ~450 words at 200 wpm, rounded up
});

test("scheduled post in the future is hidden; once its time has passed it is visible", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post({ status: "scheduled", publishAt: NOW + HOUR }));
  expect(await t.query(api.blog.listPublished, { locale: "fr", now: NOW })).toHaveLength(0);
  expect(await t.query(api.blog.getBySlug, { locale: "fr", slug: "choisir-imprimante-3d", now: NOW })).toBeNull();
  expect(await t.query(api.blog.listPublished, { locale: "fr", now: NOW + 2 * HOUR })).toHaveLength(1);
});

test("drafts and archived posts are never public", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post({ status: "draft" }));
  await t.mutation(internal.blog.upsertPost, post({ slug: "old", status: "archived" }));
  expect(await t.query(api.blog.listPublished, { locale: "fr", now: NOW })).toHaveLength(0);
});

test("getBySlug with the wrong locale returns null", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post());
  expect(await t.query(api.blog.getBySlug, { locale: "en", slug: "choisir-imprimante-3d", now: NOW })).toBeNull();
});

test("upsertPost with the same locale+slug updates instead of inserting", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post());
  await t.mutation(internal.blog.upsertPost, post({ title: "Nouveau titre" }));
  const all = await t.run((ctx) => ctx.db.query("blogPosts").collect());
  expect(all).toHaveLength(1);
  expect(all[0].title).toBe("Nouveau titre");
});

test("upsertPost with an existing sourceRef updates that post even if the slug changed", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post({ sourceRef: "gen-2026-11-28" }));
  await t.mutation(internal.blog.upsertPost, post({ sourceRef: "gen-2026-11-28", slug: "nouveau-slug" }));
  const all = await t.run((ctx) => ctx.db.query("blogPosts").collect());
  expect(all.map((p) => p.slug)).toEqual(["nouveau-slug"]);
});

test("upsertPost rejects an invalid slug and an unknown category", async () => {
  const t = await setup();
  await expect(t.mutation(internal.blog.upsertPost, post({ slug: "Pas Bon!" }))).rejects.toThrow(/slug/i);
  await expect(t.mutation(internal.blog.upsertPost, post({ categorySlug: "inconnue" }))).rejects.toThrow(/catégorie/i);
});

test("translations are linked by translationKey and exposed only when live", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post({ translationKey: "choose" }));
  await t.mutation(internal.blog.upsertPost, post({ translationKey: "choose", locale: "en", slug: "how-to-choose-a-3d-printer", title: "How to choose" }));
  const fr = await t.query(api.blog.getBySlug, { locale: "fr", slug: "choisir-imprimante-3d", now: NOW });
  expect(fr?.translations).toEqual({ fr: "choisir-imprimante-3d", en: "how-to-choose-a-3d-printer" });
});

test("listPublished filters by category and tag", async () => {
  const t = await setup();
  await t.mutation(internal.blog.upsertPost, post());
  await t.mutation(internal.blog.upsertPost, post({ slug: "tuto", categorySlug: "tutoriels", tagSlugs: ["pla"] }));
  expect((await t.query(api.blog.listPublished, { locale: "fr", now: NOW, categorySlug: "tutoriels" })).map((p) => p.slug)).toEqual(["tuto"]);
  expect((await t.query(api.blog.listPublished, { locale: "fr", now: NOW, tagSlug: "debutant" })).map((p) => p.slug)).toEqual(["choisir-imprimante-3d"]);
});

test("admin creating a NEW post with an existing slug is refused and the live post is untouched", async () => {
  const t = await setup();
  await t.mutation(internal.adminAuth.createUser, { username: "owner", displayName: "Owner", password: "correct horse battery" });
  const res = await t.mutation(api.adminAuth.signIn, { username: "owner", password: "correct horse battery" });
  if (!res.ok) throw new Error(res.error);
  await t.mutation(internal.blog.upsertPost, post({ title: "Original" }));
  await expect(t.mutation(api.blog.adminSave, { token: res.token, post: { ...post({ title: "Copie" }), source: "manual" } })).rejects.toThrow(/déjà ce slug/);
  const all = await t.run((ctx) => ctx.db.query("blogPosts").collect());
  expect(all.map((p) => p.title)).toEqual(["Original"]);
});
