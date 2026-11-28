/** Accepts 06…, 07…, 05…, +212…, 00212… with spaces/dots/dashes. Returns +212XXXXXXXXX or null.
 *  Shared by the browser forms and the Convex backend (convex/lib.ts re-exports it). */
export function normalizeMoroccanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s.\-()]/g, "");
  const match = cleaned.match(/^(?:\+212|00212|212|0)([5-7]\d{8})$/);
  return match ? `+212${match[1]}` : null;
}
