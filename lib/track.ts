/**
 * Analytics fan-out: one call → GA4 (gtag), Meta pixel (fbq), Microsoft Clarity.
 * Nothing is sent before the visitor accepts cookies (banner). Missing tools never break the page.
 *
 * Events (GA4 names): whatsapp_click, view_item, add_to_cart, begin_checkout, purchase, generate_lead, quiz_complete.
 */
export type TrackEvent = "whatsapp_click" | "view_item" | "add_to_cart" | "begin_checkout" | "purchase" | "generate_lead" | "quiz_complete";
export type Consent = "granted" | "denied";

type Fn = (...args: unknown[]) => void;
export type TrackTarget = {
  localStorage?: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  gtag?: Fn;
  fbq?: Fn;
  clarity?: Fn;
  dispatchEvent?: (e: Event) => boolean;
};

const CONSENT_KEY = "3dino_consent";
export const CONSENT_EVENT = "3dino:consent";

/** Meta standard events; others are sent as custom events. */
const META: Partial<Record<TrackEvent, string>> = {
  whatsapp_click: "Contact",
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  generate_lead: "Lead",
};
const META_CUSTOM: Partial<Record<TrackEvent, string>> = { quiz_complete: "QuizComplete" };

const browser = (): TrackTarget => (typeof window === "undefined" ? {} : (window as unknown as TrackTarget));

export function getConsent(target: TrackTarget = browser()): Consent | null {
  try {
    const v = target.localStorage?.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent, target: TrackTarget = browser()) {
  try {
    target.localStorage?.setItem(CONSENT_KEY, value);
  } catch {
    /* storage blocked */
  }
  if (typeof CustomEvent !== "undefined") target.dispatchEvent?.(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export function track(event: TrackEvent, params: Record<string, unknown> = {}, target: TrackTarget = browser()) {
  if (getConsent(target) !== "granted") return;
  const safe = (fn: Fn | undefined, ...args: unknown[]) => {
    try {
      fn?.(...args);
    } catch {
      /* a blocked or broken tag must never break the page */
    }
  };
  safe(target.gtag, "event", event, params);
  if (META[event]) safe(target.fbq, "track", META[event], params);
  else if (META_CUSTOM[event]) safe(target.fbq, "trackCustom", META_CUSTOM[event], params);
  safe(target.clarity, "event", event);
}
