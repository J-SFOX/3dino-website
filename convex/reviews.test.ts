import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { newTest } from "./test.setup";

const review = { authorName: "Youssef", rating: 5, text: "Top", locale: "fr" as const, mediaIds: [], source: "whatsapp" as const, featured: false, reviewDate: Date.UTC(2026, 10, 1) };

test("reviews.listPublished excludes unpublished reviews", async () => {
  const t = newTest();
  await t.run(async (ctx) => {
    await ctx.db.insert("reviews", { ...review, published: true });
    await ctx.db.insert("reviews", { ...review, authorName: "Hidden", published: false });
  });
  const list = await t.query(api.reviews.listPublished, {});
  expect(list.map((r) => r.authorName)).toEqual(["Youssef"]);
});

test("reviews.summary returns count and average of published reviews only", async () => {
  const t = newTest();
  await t.run(async (ctx) => {
    await ctx.db.insert("reviews", { ...review, rating: 5, published: true });
    await ctx.db.insert("reviews", { ...review, rating: 4, published: true });
    await ctx.db.insert("reviews", { ...review, rating: 1, published: false });
  });
  expect(await t.query(api.reviews.summary, {})).toEqual({ count: 2, average: 4.5 });
});

test("reviews.summary with productId counts only that product's published reviews", async () => {
  const t = newTest();
  const [a, b] = await t.run(async (ctx) => {
    const { productData } = await import("./test.setup");
    return [await ctx.db.insert("products", productData()), await ctx.db.insert("products", productData({ slug: "other" }))];
  });
  await t.run(async (ctx) => {
    await ctx.db.insert("reviews", { ...review, rating: 5, productId: a, published: true });
    await ctx.db.insert("reviews", { ...review, rating: 3, productId: b, published: true });
  });
  expect(await t.query(api.reviews.summary, { productId: a })).toEqual({ count: 1, average: 5 });
  expect(await t.query(api.reviews.summary, {})).toEqual({ count: 2, average: 4 });
});
