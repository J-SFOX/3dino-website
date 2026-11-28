/**
 * First-touch attribution: where did this visitor come from (UTM, Google/Meta click IDs, referrer)?
 * Stored in the browser for 30 days and attached to every order and lead, so ads can be measured
 * and the customer journey merged later with ad/CSV exports. Field names match `attributionValidator`.
 */
export type Attribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  gclid?: string;
  fbclid?: string;
  landingPage?: string;
  referrer?: string;
};

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">;
const KEY = "3dino_attr";
const TTL = 30 * 24 * 60 * 60 * 1000;
const PARAMS: [string, keyof Attribution][] = [
  ["utm_source", "utmSource"], ["utm_medium", "utmMedium"], ["utm_campaign", "utmCampaign"],
  ["utm_content", "utmContent"], ["utm_term", "utmTerm"], ["gclid", "gclid"], ["fbclid", "fbclid"],
];

type Env = { storage?: Storage; now?: number; href?: string; referrer?: string };

function env(e: Env) {
  return {
    storage: e.storage ?? (typeof window !== "undefined" ? window.localStorage : undefined),
    now: e.now ?? Date.now(),
    href: e.href ?? (typeof window !== "undefined" ? window.location.href : ""),
    referrer: e.referrer ?? (typeof document !== "undefined" ? document.referrer : ""),
  };
}

export function getAttribution(e: Env = {}): Attribution | undefined {
  const { storage, now } = env(e);
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return undefined;
    const { at, data } = JSON.parse(raw) as { at: number; data: Attribution };
    if (now - at > TTL) return undefined;
    return data;
  } catch {
    return undefined;
  }
}

/** Call once per page view (client side). Records only the first touch within 30 days. */
export function captureAttribution(e: Env = {}) {
  const { storage, now, href, referrer } = env(e);
  try {
    if (!storage || !href || getAttribution({ storage, now })) return;
    const url = new URL(href);
    const data: Attribution = {};
    for (const [param, field] of PARAMS) {
      const v = url.searchParams.get(param);
      if (v) data[field] = v.slice(0, 200);
    }
    const external = referrer && new URL(referrer).hostname !== url.hostname;
    if (external) data.referrer = referrer.slice(0, 300);
    if (Object.keys(data).length === 0) return; // direct or internal navigation: nothing to record
    data.landingPage = (url.pathname + url.search).slice(0, 300);
    storage.setItem(KEY, JSON.stringify({ at: now, data }));
  } catch {
    // Private mode / blocked storage: attribution is best-effort.
  }
}
