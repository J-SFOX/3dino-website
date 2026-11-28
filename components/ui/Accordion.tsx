import type { ReactNode } from "react";

export type AccordionItem = { q: string; a: ReactNode };

/** FAQ list built on native <details>: keyboard accessible, no JavaScript, content stays indexable. */
export function Accordion({ items }: { items: AccordionItem[] }) {
  return (
    <div className="divide-y divide-line rounded-card border border-line bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-6">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4 text-left font-semibold text-ink">
            <span>{item.q}</span>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-paper text-lg leading-none text-ink-soft transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="pb-5 leading-relaxed text-muted">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
