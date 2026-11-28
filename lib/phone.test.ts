import { expect, test } from "vitest";
import { normalizeMoroccanPhone } from "./phone";

test("mobile numbers in every common format normalize to +212XXXXXXXXX", () => {
  for (const raw of ["0612345678", "06 12 34 56 78", "06.12.34.56.78", "+212612345678", "+212 6 12 34 56 78", "00212612345678", "212612345678", "+212 06 12 34 56 78", "0707070707"]) {
    expect(normalizeMoroccanPhone(raw), raw).toMatch(/^\+212[67]\d{8}$/);
  }
  expect(normalizeMoroccanPhone("+212 06 12 34 56 78")).toBe("+212612345678");
});

test("landlines (05…), wrong prefixes and wrong lengths are rejected", () => {
  for (const raw of ["0522123456", "+212522123456", "0812345678", "061234567", "06123456789", "abc"]) {
    expect(normalizeMoroccanPhone(raw), raw).toBeNull();
  }
});
