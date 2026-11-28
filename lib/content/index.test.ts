import { expect, test } from "vitest";
import { fill, getContent } from "./index";

test("fill replaces every {placeholder} and leaves unknown ones visible", () => {
  expect(fill("Livrée en {inStock}, {inStock} !", { inStock: "24–48h" })).toBe("Livrée en 24–48h, 24–48h !");
  expect(fill("Plus que {n} en stock", { n: 1 })).toBe("Plus que 1 en stock");
  expect(fill("Hello {missing}", {})).toBe("Hello {missing}");
});

test("getContent returns the language asked and falls back to French", () => {
  expect(getContent("en").nav.printers).toBe("Printers");
  expect(getContent("fr").nav.printers).toBe("Imprimantes");
  expect(getContent("xx").nav.printers).toBe("Imprimantes");
});
