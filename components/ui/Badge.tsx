import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "stock" | "order" | "info" | "neutral" | "accent";

const tones: Record<Tone, string> = {
  stock: "bg-stock-50 text-stock",
  order: "bg-order-50 text-order",
  info: "bg-cyan-50 text-cyan-700",
  neutral: "bg-paper text-ink-soft",
  accent: "bg-filament-50 text-filament-700",
};

export function Badge({ tone = "neutral", children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone], className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
