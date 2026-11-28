import { expect, test } from "vitest";
import { recommend, type QuizProduct } from "./quiz";

const P = (slug: string, priceMad: number, level: QuizProduct["level"], multicolor: boolean, buildSize: QuizProduct["buildSize"], availability: QuizProduct["availability"] = "preorder"): QuizProduct => ({ slug, priceMad, level, multicolor, buildSize, availability });
const catalog = [
  P("a1", 4930, "beginner", false, "medium", "in_stock"),
  P("a1-combo", 6470, "beginner", true, "medium"),
  P("p2s-combo", 12425, "intermediate", true, "medium", "in_stock"),
  P("a2l", 6610, "intermediate", false, "large"),
  P("k2-combo", 9620, "intermediate", true, "large"),
  P("k2-pro-combo", 12850, "pro", true, "large"),
];

test("beginner, one colour, budget under 6000 → A1", () => {
  expect(recommend(catalog, { usage: "learn", experience: "none", color: "single", size: "medium", budget: "6000" })[0].slug).toBe("a1");
});

test("beginner wanting colours with 6–9k budget → A1 Combo", () => {
  expect(recommend(catalog, { usage: "learn", experience: "none", color: "multi", size: "small", budget: "9000" })[0].slug).toBe("a1-combo");
});

test("seller, large parts, multi-colour, 9–13k → a large multi-colour machine within budget", () => {
  const best = recommend(catalog, { usage: "sell", experience: "some", color: "multi", size: "large", budget: "13000" })[0];
  expect(best.buildSize).toBe("large");
  expect(best.multicolor).toBe(true);
  expect(best.priceMad).toBeLessThanOrEqual(13000);
});

test("unavailable products are never recommended", () => {
  const list = [P("gone", 3000, "beginner", false, "medium", "unavailable"), P("a1", 4930, "beginner", false, "medium", "in_stock")];
  expect(recommend(list, { budget: "6000" }).map((p) => p.slug)).toEqual(["a1"]);
});

test("returns up to 3 results, best first", () => {
  expect(recommend(catalog, {}).length).toBe(3);
});
