import { expect, test } from "vitest";
import { captureAttribution, getAttribution } from "./attribution";

function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}
const DAY = 24 * 60 * 60 * 1000;

test("parses utm_*, gclid and fbclid from the landing URL", () => {
  const s = memoryStorage();
  captureAttribution({ storage: s, now: 0, href: "https://3dino.ma/imprimantes-3d?utm_source=instagram&utm_medium=paid&utm_campaign=launch&utm_content=reel1&utm_term=a1&gclid=G1&fbclid=F1", referrer: "" });
  expect(getAttribution({ storage: s, now: 1 })).toEqual({
    utmSource: "instagram", utmMedium: "paid", utmCampaign: "launch", utmContent: "reel1", utmTerm: "a1", gclid: "G1", fbclid: "F1",
    landingPage: "/imprimantes-3d?utm_source=instagram&utm_medium=paid&utm_campaign=launch&utm_content=reel1&utm_term=a1&gclid=G1&fbclid=F1",
  });
});

test("keeps the first touch: a later visit does not overwrite it", () => {
  const s = memoryStorage();
  captureAttribution({ storage: s, now: 0, href: "https://3dino.ma/?utm_source=google", referrer: "" });
  captureAttribution({ storage: s, now: DAY, href: "https://3dino.ma/?utm_source=facebook", referrer: "" });
  expect(getAttribution({ storage: s, now: DAY })?.utmSource).toBe("google");
});

test("first touch expires after 30 days, then a new visit is recorded", () => {
  const s = memoryStorage();
  captureAttribution({ storage: s, now: 0, href: "https://3dino.ma/?utm_source=google", referrer: "" });
  expect(getAttribution({ storage: s, now: 31 * DAY })).toBeUndefined();
  captureAttribution({ storage: s, now: 31 * DAY, href: "https://3dino.ma/?utm_source=tiktok", referrer: "" });
  expect(getAttribution({ storage: s, now: 31 * DAY })?.utmSource).toBe("tiktok");
});

test("an external referrer without UTM is recorded; an internal one is ignored", () => {
  const s = memoryStorage();
  captureAttribution({ storage: s, now: 0, href: "https://3dino.ma/faq", referrer: "https://3dino.ma/" });
  expect(getAttribution({ storage: s, now: 0 })).toBeUndefined();
  captureAttribution({ storage: s, now: 0, href: "https://3dino.ma/faq", referrer: "https://www.google.com/" });
  expect(getAttribution({ storage: s, now: 0 })).toEqual({ referrer: "https://www.google.com/", landingPage: "/faq" });
});

test("broken storage never throws", () => {
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => {} };
  expect(() => captureAttribution({ storage: broken, now: 0, href: "https://3dino.ma/?utm_source=x", referrer: "" })).not.toThrow();
  expect(getAttribution({ storage: broken, now: 0 })).toBeUndefined();
});
