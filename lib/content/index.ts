/** Access to the site copy per language, plus the {placeholder} filler. */
import { en } from "./en";
import { fr, type SiteContent } from "./fr";

const byLocale: Record<string, SiteContent> = { fr, en };

export type { SiteContent };

export function getContent(locale: string): SiteContent {
  return byLocale[locale] ?? fr;
}

/** "Livrée en {inStock}" + { inStock: "24–48h" } → "Livrée en 24–48h". Unknown keys stay visible. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
