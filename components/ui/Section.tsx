import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  id?: string;
  tone?: "white" | "paper" | "ink";
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  /** Heading level of the title (pages have exactly one h1, so sections default to h2). */
  as?: "h2" | "h3";
  align?: "left" | "center";
  className?: string;
  children?: ReactNode;
};

const tones = { white: "bg-white", paper: "bg-paper", ink: "bg-ink text-white" };

/** Page section with consistent spacing and an optional heading block. */
export function Section({ id, tone = "white", eyebrow, title, intro, as: H = "h2", align = "left", className, children }: Props) {
  const centered = align === "center";
  return (
    <section id={id} className={cn("section-y", tones[tone], className)} aria-labelledby={title && id ? `${id}-title` : undefined}>
      <div className="container-page">
        {(eyebrow || title || intro) && (
          <header className={cn("mb-10 max-w-2xl md:mb-14", centered && "mx-auto text-center")}>
            {eyebrow && <p className={cn("eyebrow mb-3", tone === "ink" && "text-cyan-100")}>{eyebrow}</p>}
            {title && (
              <H id={id ? `${id}-title` : undefined} className={cn("text-h2", tone === "ink" && "text-white")}>
                {title}
              </H>
            )}
            {intro && <p className={cn("text-lead mt-4", tone === "ink" && "text-white/75")}>{intro}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
