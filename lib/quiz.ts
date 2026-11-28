/**
 * "Quelle imprimante 3D choisir ?" quiz: questions (FR/EN) and the scoring that picks the machine.
 * Scoring priorities: never over budget > multi-colour wish > big enough > right level > in stock.
 */
export type Answers = {
  usage?: "learn" | "study" | "sell" | "unsure";
  experience?: "none" | "some" | "expert";
  color?: "multi" | "single" | "unsure";
  size?: "small" | "medium" | "large";
  budget?: "6000" | "9000" | "13000" | "any";
};

export type QuizProduct = {
  slug: string;
  priceMad: number;
  level: "beginner" | "intermediate" | "pro";
  multicolor: boolean;
  buildSize: "small" | "medium" | "large";
  availability: "in_stock" | "preorder" | "unavailable";
};

const LEVEL_RANK = { beginner: 0, intermediate: 1, pro: 2 } as const;
const SIZE_RANK = { small: 0, medium: 1, large: 2 } as const;

function score(p: QuizProduct, a: Answers) {
  let s = 0;
  if (a.budget && a.budget !== "any") {
    const max = Number(a.budget);
    if (p.priceMad > max) s -= 10 + (p.priceMad - max) / 500;
    else s += 2 - (max - p.priceMad) / 4000; // close to the budget = better fit
  }
  const wanted = a.usage === "sell" || a.experience === "expert" ? 2 : a.experience === "some" || a.usage === "study" ? 1 : 0;
  s -= Math.abs(LEVEL_RANK[p.level] - wanted) * 1.5;
  if (a.color === "multi") s += p.multicolor ? 3 : -3;
  if (a.color === "single") s += p.multicolor ? -1 : 1;
  if (a.size) {
    const diff = SIZE_RANK[p.buildSize] - SIZE_RANK[a.size];
    s += diff < 0 ? -4 : diff === 0 ? 1 : 0.3;
  }
  if (p.availability === "in_stock") s += 1;
  return s;
}

/** Best 3 orderable machines for these answers, best first. */
export function recommend<T extends QuizProduct>(products: T[], a: Answers): T[] {
  return products
    .filter((p) => p.availability !== "unavailable")
    .map((p) => ({ p, s: score(p, a) }))
    .sort((x, y) => y.s - x.s)
    .map((x) => x.p)
    .slice(0, 3);
}

type Q = { key: keyof Answers; title: string; options: { value: string; label: string; hint?: string }[] };

export const QUESTIONS: Record<"fr" | "en", Q[]> = {
  fr: [
    { key: "usage", title: "Vous voulez imprimer pour quoi ?", options: [
      { value: "learn", label: "Apprendre, loisirs, maison" },
      { value: "study", label: "Études, maquettes, prototypes" },
      { value: "sell", label: "Produire des objets à vendre" },
      { value: "unsure", label: "Je ne sais pas encore" },
    ] },
    { key: "experience", title: "Votre niveau en impression 3D ?", options: [
      { value: "none", label: "Jamais imprimé", hint: "Pas de souci : on installe et on vous forme" },
      { value: "some", label: "J'ai déjà un peu pratiqué" },
      { value: "expert", label: "Je maîtrise" },
    ] },
    { key: "color", title: "Imprimer en plusieurs couleurs ?", options: [
      { value: "multi", label: "Oui, plusieurs couleurs", hint: "Version Combo avec système multicolore" },
      { value: "single", label: "Une couleur suffit" },
      { value: "unsure", label: "Je ne sais pas" },
    ] },
    { key: "size", title: "La taille de vos objets ?", options: [
      { value: "small", label: "Petits (figurines, porte-clés…)" },
      { value: "medium", label: "Moyens (pièces, rangements…)" },
      { value: "large", label: "Grands (casques, grosses pièces…)" },
    ] },
    { key: "budget", title: "Votre budget ?", options: [
      { value: "6000", label: "Moins de 6 000 DH" },
      { value: "9000", label: "6 000 à 9 000 DH" },
      { value: "13000", label: "9 000 à 13 000 DH" },
      { value: "any", label: "Flexible, je veux la bonne machine" },
    ] },
  ],
  en: [
    { key: "usage", title: "What do you want to print?", options: [
      { value: "learn", label: "Learning, hobbies, home" },
      { value: "study", label: "Studies, models, prototypes" },
      { value: "sell", label: "Products to sell" },
      { value: "unsure", label: "Not sure yet" },
    ] },
    { key: "experience", title: "Your 3D printing experience?", options: [
      { value: "none", label: "Never printed", hint: "No problem: we set it up and train you" },
      { value: "some", label: "I've tried a bit" },
      { value: "expert", label: "I'm experienced" },
    ] },
    { key: "color", title: "Print in several colours?", options: [
      { value: "multi", label: "Yes, several colours", hint: "Combo version with multi-colour system" },
      { value: "single", label: "One colour is enough" },
      { value: "unsure", label: "Not sure" },
    ] },
    { key: "size", title: "How big are your objects?", options: [
      { value: "small", label: "Small (figurines, keychains…)" },
      { value: "medium", label: "Medium (parts, storage…)" },
      { value: "large", label: "Large (helmets, big parts…)" },
    ] },
    { key: "budget", title: "Your budget?", options: [
      { value: "6000", label: "Under 6,000 MAD" },
      { value: "9000", label: "6,000 to 9,000 MAD" },
      { value: "13000", label: "9,000 to 13,000 MAD" },
      { value: "any", label: "Flexible, I want the right machine" },
    ] },
  ],
};

/** Human-readable answers, sent with the order / WhatsApp message so the team knows the context. */
export function summarize(a: Answers, locale: "fr" | "en" = "fr") {
  return QUESTIONS[locale]
    .map((q) => {
      const opt = q.options.find((o) => o.value === a[q.key]);
      return opt ? `${q.title} ${opt.label}` : null;
    })
    .filter(Boolean)
    .join(" | ");
}
