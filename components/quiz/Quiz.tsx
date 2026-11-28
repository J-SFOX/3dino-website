"use client";
import { useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import type { Id } from "@/convex/_generated/dataModel";
import { Button, ButtonLink } from "@/components/ui/Button";
import { OrderForm } from "@/components/order/OrderForm";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { AvailabilityBadge, Price, ProductImage, type Delivery } from "@/components/site/ProductBits";
import { ArrowRightIcon, CheckIcon } from "@/components/site/Icons";
import { fill, type SiteContent } from "@/lib/content";
import { QUESTIONS, recommend, summarize, type Answers } from "@/lib/quiz";
import { track } from "@/lib/track";
import { cn } from "@/lib/cn";

export type QuizItem = {
  _id: Id<"products">;
  slug: string;
  fullName: string;
  brand: string;
  name: string;
  priceMad: number;
  compareAtPriceMad?: number;
  level: "beginner" | "intermediate" | "pro";
  multicolor: boolean;
  buildSize: "small" | "medium" | "large";
  availability: "in_stock" | "preorder" | "unavailable";
  imageUrls: string[];
  shortDescription: string;
};

/** 5-question quiz → best machine + order form + WhatsApp with the answers attached. */
export function Quiz({ products, c, d, whatsapp }: { products: QuizItem[]; c: SiteContent; d: Delivery; whatsapp: string }) {
  const locale = useLocale() as "fr" | "en";
  const questions = QUESTIONS[locale];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [ordering, setOrdering] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const done = step >= questions.length;
  const results = useMemo(() => (done ? recommend(products, answers) : []), [done, products, answers]);
  const summary = summarize(answers, locale);

  function choose(value: string) {
    const next = { ...answers, [questions[step].key]: value };
    setAnswers(next);
    setStep(step + 1);
    if (step + 1 === questions.length) {
      const best = recommend(products, next)[0];
      track("quiz_complete", { recommended: best?.slug, ...next });
    }
    top.current?.focus();
  }

  if (!done) {
    const q = questions[step];
    return (
      <div ref={top} tabIndex={-1} className="card mx-auto max-w-2xl p-6 outline-none md:p-10">
        <div className="flex items-center justify-between text-sm font-semibold text-muted">
          <span>{fill(c.quiz.step, { n: step + 1, total: questions.length })}</span>
          {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="rounded-full px-3 py-2 hover:bg-paper">← {c.quiz.back}</button>}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper" aria-hidden>
          <div className="h-full rounded-full bg-filament-500 transition-[width]" style={{ width: `${(step / questions.length) * 100}%` }} />
        </div>
        <fieldset className="mt-8">
          <legend className="text-h3 md:text-2xl">{q.title}</legend>
          <div className="mt-6 grid gap-3">
            {q.options.map((o) => (
              <button key={o.value} type="button" onClick={() => choose(o.value)} className={cn("flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-colors hover:border-ink hover:bg-paper", answers[q.key] === o.value ? "border-ink bg-paper" : "border-line-strong")}>
                <span>
                  <span className="block font-semibold">{o.label}</span>
                  {o.hint && <span className="mt-0.5 block text-sm text-muted">{o.hint}</span>}
                </span>
                <ArrowRightIcon className="size-5 shrink-0 text-muted" />
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    );
  }

  const best = results[0];
  if (!best) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <p>{c.quiz.noResult}</p>
        <div className="mt-6 flex justify-center"><WhatsAppButton number={whatsapp} message={summary} label={c.common.askWhatsapp} placement="quiz_noresult" /></div>
      </div>
    );
  }
  const waMessage = fill(c.quiz.whatsappMessage, { product: best.fullName, summary });

  return (
    <div ref={top} tabIndex={-1} className="mx-auto max-w-5xl outline-none" aria-live="polite">
      <div className="card grid gap-8 overflow-hidden p-5 md:grid-cols-2 md:p-8">
        <ProductImage p={best} sizes="(min-width: 768px) 460px, 90vw" />
        <div>
          <p className="eyebrow">{c.quiz.resultEyebrow}</p>
          <h2 className="text-h2 mt-2">{fill(c.quiz.resultTitle, { product: best.fullName })}</h2>
          <p className="mt-3 text-muted">{best.shortDescription}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3"><Price p={best} size="lg" /><AvailabilityBadge p={best} c={c} d={d} /></div>
          <p className="mt-3 flex gap-2 text-sm text-muted"><CheckIcon className="size-5 shrink-0 text-stock" />{c.quiz.resultWhy}</p>
          {!ordering ? (
            <div className="mt-6 flex flex-col gap-3">
              <Button size="lg" onClick={() => { setOrdering(true); track("add_to_cart", { currency: "MAD", value: best.priceMad, items: [{ item_id: best.slug, item_name: best.fullName, price: best.priceMad }] }); }}>{c.quiz.orderCta}</Button>
              <WhatsAppButton number={whatsapp} message={waMessage} label={c.common.askWhatsapp} placement="quiz_result" variant="secondary" />
            </div>
          ) : (
            <div className="mt-6"><OrderForm product={{ _id: best._id, fullName: best.fullName, priceMad: best.priceMad, slug: best.slug }} t={c.orderForm} source="quiz" quizSummary={summary} /></div>
          )}
        </div>
      </div>

      {results.length > 1 && (
        <section className="mt-12" aria-labelledby="alt-title">
          <h2 id="alt-title" className="text-h3">{c.quiz.alternatives}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {results.slice(1).map((p) => (
              <li key={p._id} className="card flex items-center gap-4 p-4">
                <ProductImage p={p} sizes="96px" className="size-24 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{p.fullName}</p>
                  <Price p={p} />
                  <AvailabilityBadge p={p} c={c} d={d} />
                </div>
                <ButtonLink href={{ pathname: "/imprimantes-3d/[slug]", params: { slug: p.slug } }} variant="secondary" aria-label={`${c.common.viewProduct}: ${p.fullName}`}><ArrowRightIcon /></ButtonLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-10 text-center">
        <button type="button" className="font-semibold text-cyan-600 underline" onClick={() => { setStep(0); setAnswers({}); setOrdering(false); }}>{c.quiz.restart}</button>
      </div>
    </div>
  );
}
