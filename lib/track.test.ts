import { beforeEach, expect, test } from "vitest";
import { getConsent, setConsent, track, type TrackTarget } from "./track";

let calls: unknown[][];
let target: TrackTarget;
const store = new Map<string, string>();

beforeEach(() => {
  calls = [];
  store.clear();
  target = {
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v), removeItem: (k) => void store.delete(k) },
    gtag: (...a: unknown[]) => void calls.push(["gtag", ...a]),
    fbq: (...a: unknown[]) => void calls.push(["fbq", ...a]),
    clarity: (...a: unknown[]) => void calls.push(["clarity", ...a]),
    dispatchEvent: () => true,
  };
});

test("without consent, track sends nothing and queues nothing", () => {
  track("purchase", { value: 4930 }, target);
  expect(calls).toEqual([]);
  setConsent("granted", target);
  expect(calls).toEqual([]); // nothing replayed later either
});

test("after consent, a purchase goes to GA4, Meta (Purchase) and Clarity", () => {
  setConsent("granted", target);
  track("purchase", { value: 4930, currency: "MAD", transaction_id: "3D-1001" }, target);
  expect(calls).toContainEqual(["gtag", "event", "purchase", { value: 4930, currency: "MAD", transaction_id: "3D-1001" }]);
  expect(calls).toContainEqual(["fbq", "track", "Purchase", { value: 4930, currency: "MAD", transaction_id: "3D-1001" }]);
  expect(calls).toContainEqual(["clarity", "event", "purchase"]);
});

test("WhatsApp click maps to Meta Contact; quiz_complete to a custom event", () => {
  setConsent("granted", target);
  track("whatsapp_click", { placement: "floating" }, target);
  track("quiz_complete", { recommended: "a1" }, target);
  expect(calls).toContainEqual(["fbq", "track", "Contact", { placement: "floating" }]);
  expect(calls).toContainEqual(["fbq", "trackCustom", "QuizComplete", { recommended: "a1" }]);
});

test("declined consent is remembered and blocks tracking", () => {
  setConsent("denied", target);
  expect(getConsent(target)).toBe("denied");
  track("generate_lead", {}, target);
  expect(calls).toEqual([]);
});

test("missing tools (ad blocker) never throw", () => {
  setConsent("granted", target);
  const bare: TrackTarget = { localStorage: target.localStorage, dispatchEvent: () => true };
  expect(() => track("view_item", {}, bare)).not.toThrow();
});
