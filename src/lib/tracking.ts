/**
 * Meta Pixel + Google Analytics 4, loaded only when their IDs are set in the env.
 * Events: ViewContent (product page), Lead (quiz finished), Contact (WhatsApp click),
 * Purchase (COD order sent). Add the Conversions API server-side later.
 */
type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;
const GA4_ID = import.meta.env.VITE_GA4_ID as string | undefined;

function loadScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function initTracking() {
  if (PIXEL_ID && !window.fbq) {
    const fbq = function (...args: unknown[]) {
      (fbq as unknown as { queue: unknown[] }).queue.push(args);
    } as unknown as Window["fbq"] & { queue: unknown[]; loaded: boolean; version: string };
    fbq!.queue = [];
    fbq!.loaded = true;
    fbq!.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq!("init", PIXEL_ID);
  }
  if (GA4_ID && !window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function (...args: unknown[]) {
      window.dataLayer!.push(args);
    };
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID, { send_page_view: false });
  }
}

export function trackPageView(path: string) {
  window.fbq?.("track", "PageView");
  window.gtag?.("event", "page_view", { page_path: path });
}

type EventName = "ViewContent" | "Lead" | "Contact" | "Purchase";

const GA4_NAMES: Record<EventName, string> = {
  ViewContent: "view_item",
  Lead: "generate_lead",
  Contact: "contact",
  Purchase: "purchase",
};

export function track(event: EventName, params: Params = {}) {
  window.fbq?.("track", event, { currency: "MAD", ...params });
  window.gtag?.("event", GA4_NAMES[event], { currency: "MAD", ...params });
}
