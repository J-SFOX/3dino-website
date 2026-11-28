import { useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { WhatsAppIcon } from "../components/Icons";
import OrderForm from "../components/OrderForm";
import { AvailabilityBadge, Price, ProductImage } from "../components/ProductBits";
import { formatMad, whatsappLink } from "../config";
import { track } from "../lib/tracking";
import { fullProductName, usePageTitle, type Product } from "../lib/types";

type Answers = {
  usage?: "learn" | "study" | "sell" | "unsure";
  experience?: "none" | "some" | "expert";
  color?: "multi" | "single" | "unsure";
  size?: "small" | "medium" | "large";
  budget?: "6000" | "9000" | "13000" | "any";
};

type Question<K extends keyof Answers> = {
  key: K;
  title: string;
  options: { value: NonNullable<Answers[K]>; label: string; hint?: string }[];
};

const QUESTIONS = [
  {
    key: "usage",
    title: "Vous voulez imprimer pour quoi ?",
    options: [
      { value: "learn", label: "Apprendre, loisirs, maison" },
      { value: "study", label: "Études, maquettes, prototypes" },
      { value: "sell", label: "Produire des objets à vendre" },
      { value: "unsure", label: "Je ne sais pas encore" },
    ],
  } as Question<"usage">,
  {
    key: "experience",
    title: "Votre niveau en impression 3D ?",
    options: [
      { value: "none", label: "Jamais imprimé", hint: "Pas de souci, on installe et on vous forme" },
      { value: "some", label: "J'ai déjà un peu pratiqué" },
      { value: "expert", label: "Je maîtrise" },
    ],
  } as Question<"experience">,
  {
    key: "color",
    title: "Imprimer en plusieurs couleurs ?",
    options: [
      { value: "multi", label: "Oui, plusieurs couleurs", hint: "Version Combo avec système multi-couleurs" },
      { value: "single", label: "Une couleur suffit" },
      { value: "unsure", label: "Je ne sais pas" },
    ],
  } as Question<"color">,
  {
    key: "size",
    title: "La taille de vos objets ?",
    options: [
      { value: "small", label: "Petits (figurines, porte-clés...)" },
      { value: "medium", label: "Moyens (pièces, rangements...)" },
      { value: "large", label: "Grands (casques, grosses pièces...)" },
    ],
  } as Question<"size">,
  {
    key: "budget",
    title: "Votre budget ?",
    options: [
      { value: "6000", label: "Moins de 6 000 DH" },
      { value: "9000", label: "6 000 à 9 000 DH" },
      { value: "13000", label: "9 000 à 13 000 DH" },
      { value: "any", label: "Flexible, je veux la bonne machine" },
    ],
  } as Question<"budget">,
];

const LEVEL_RANK = { beginner: 0, intermediate: 1, pro: 2 } as const;
const SIZE_RANK = { small: 0, medium: 1, large: 2 } as const;

function score(p: Product, a: Answers) {
  let s = 0;
  // Budget: going over is the strongest penalty
  if (a.budget && a.budget !== "any") {
    const max = Number(a.budget);
    if (p.priceMad > max) s -= 10 + (p.priceMad - max) / 500;
    else s += 2 - (max - p.priceMad) / 4000; // close to the budget = better fit
  }
  // Level
  const wanted =
    a.usage === "sell" || a.experience === "expert" ? 2 : a.experience === "some" || a.usage === "study" ? 1 : 0;
  s -= Math.abs(LEVEL_RANK[p.level] - wanted) * 1.5;
  // Colors
  if (a.color === "multi") s += p.multicolor ? 3 : -3;
  if (a.color === "single") s += p.multicolor ? -1 : 1;
  // Size: the machine must be at least as big as needed
  if (a.size) {
    const diff = SIZE_RANK[p.buildSize] - SIZE_RANK[a.size];
    s += diff < 0 ? -4 : diff === 0 ? 1 : 0.3;
  }
  // Ready now is a plus
  if (p.availability === "in_stock") s += 1;
  if (p.availability === "unavailable") s -= 100;
  return s;
}

function summarize(a: Answers) {
  return QUESTIONS.map((q) => {
    const value = a[q.key];
    const opt = (q.options as { value: string; label: string }[]).find((o) => o.value === value);
    return opt ? `${q.title} ${opt.label}` : null;
  })
    .filter(Boolean)
    .join(" | ");
}

export default function QuizPage() {
  usePageTitle("Quelle imprimante 3D choisir ?");
  const products = useQuery(api.products.list);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [showForm, setShowForm] = useState(false);

  const done = step >= QUESTIONS.length;
  const ranked = useMemo(
    () => (products ?? []).map((p) => ({ p, s: score(p, answers) })).sort((x, y) => y.s - x.s),
    [products, answers],
  );
  const best = ranked[0]?.p;
  const alternative = ranked[1]?.p;

  useEffect(() => {
    if (done && best) track("Lead", { content_name: fullProductName(best), value: best.priceMad });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  function choose(value: string) {
    const q = QUESTIONS[step];
    setAnswers((a) => ({ ...a, [q.key]: value }));
    setStep((s) => s + 1);
  }

  function restart() {
    setAnswers({});
    setStep(0);
    setShowForm(false);
  }

  if (!done) {
    const q = QUESTIONS[step];
    return (
      <div className="container-page max-w-2xl py-12">
        <p className="mb-2 text-sm font-medium text-brand-700">Question {step + 1} / {QUESTIONS.length}</p>
        <div className="mb-8 h-2 overflow-hidden rounded-full bg-stone-200">
          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
        </div>
        <h1 className="mb-6 text-2xl font-extrabold text-stone-900 sm:text-3xl">{q.title}</h1>
        <div className="space-y-3">
          {(q.options as { value: string; label: string; hint?: string }[]).map((o) => (
            <button
              key={o.value}
              onClick={() => choose(o.value)}
              className="card w-full p-5 text-left transition hover:border-brand-500 hover:shadow-md"
            >
              <span className="block font-semibold text-stone-900">{o.label}</span>
              {o.hint && <span className="mt-1 block text-sm text-stone-500">{o.hint}</span>}
            </button>
          ))}
        </div>
        {step > 0 && (
          <button onClick={() => setStep((s) => s - 1)} className="mt-6 text-sm font-medium text-stone-500 hover:text-stone-900">
            ← Question précédente
          </button>
        )}
      </div>
    );
  }

  if (!best) {
    return <div className="container-page py-12"><div className="card h-96 animate-pulse bg-stone-100" /></div>;
  }

  const summary = summarize(answers);
  const waMessage = `Salam 3dino, le quiz m'a recommandé la ${fullProductName(best)} (${formatMad(best.priceMad)}). Mes réponses : ${summary}. Vous pouvez me conseiller ?`;

  return (
    <div className="container-page max-w-4xl py-12">
      <p className="mb-2 text-sm font-medium text-brand-700">Votre résultat</p>
      <h1 className="mb-8 text-3xl font-extrabold text-stone-900">La machine qu'il vous faut :</h1>

      <div className="card grid gap-6 overflow-hidden p-6 sm:grid-cols-[220px_1fr]">
        <div className="aspect-square overflow-hidden rounded-xl bg-white">
          <ProductImage product={best} />
        </div>
        <div className="space-y-4">
          <AvailabilityBadge availability={best.availability} />
          <h2 className="text-2xl font-bold text-stone-900">{fullProductName(best)}</h2>
          <Price product={best} size="lg" />
          <p className="text-stone-600">{best.shortDescription}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button onClick={() => setShowForm(true)} className="btn-primary flex-1">Commander, paiement à la livraison</button>
            <a
              href={whatsappLink(waMessage)}
              onClick={() => track("Contact", { content_name: `quiz:${best.slug}` })}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp flex-1"
            >
              <WhatsAppIcon /> En parler sur WhatsApp
            </a>
          </div>
          <Link to={`/imprimantes/${best.slug}`} className="inline-block text-sm font-semibold text-brand-700 hover:underline">
            Voir la fiche complète →
          </Link>
        </div>
      </div>

      {showForm && (
        <div className="mt-6">
          <OrderForm product={best} source="quiz" quizSummary={summary} />
        </div>
      )}

      {alternative && (
        <p className="mt-6 text-stone-600">
          Autre option :{" "}
          <Link to={`/imprimantes/${alternative.slug}`} className="font-semibold text-brand-700 hover:underline">
            {fullProductName(alternative)} ({formatMad(alternative.priceMad)})
          </Link>
        </p>
      )}

      <button onClick={restart} className="mt-8 text-sm font-medium text-stone-500 hover:text-stone-900">↻ Refaire le quiz</button>
    </div>
  );
}
