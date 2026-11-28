/**
 * Moroccan MOBILE numbers only (06…/07…): the order flow confirms on WhatsApp, which landlines (05…) can't receive.
 * Accepts 06…, +212…, 00212…, 212…, and "+212 06…" (extra trunk 0), with spaces/dots/dashes/brackets.
 * Returns +212XXXXXXXXX or null. Shared by the browser forms and the Convex backend.
 */
export function normalizeMoroccanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.\-()]/g, "");
  const match = cleaned.match(/^(?:(?:\+|00)?2120?|0)([67]\d{8})$/);
  return match ? `+212${match[1]}` : null;
}
