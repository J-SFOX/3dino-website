import { cn } from "@/lib/cn";

/**
 * Wordmark: "3dino" with a layered "3" badge (stacked print layers + CMYK dots).
 * Placeholder until a designed logo exists; swap the SVG here only.
 */
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill={inverted ? "#ffffff" : "#131c27"} />
        <g fill={inverted ? "#131c27" : "#ffffff"}>
          <rect x="8" y="8" width="16" height="3" rx="1.5" />
          <rect x="12" y="14.5" width="12" height="3" rx="1.5" />
          <rect x="8" y="21" width="16" height="3" rx="1.5" />
        </g>
        <circle cx="9.5" cy="16" r="1.6" fill="#00a3e0" />
        <circle cx="25.5" cy="5.5" r="1.4" fill="#e5007e" />
        <circle cx="25.5" cy="26.5" r="1.4" fill="#ffd500" />
      </svg>
      <span className={cn("text-[1.375rem] font-extrabold tracking-tight", inverted ? "text-white" : "text-ink")}>
        3dino<span className="text-filament-500">.</span>
      </span>
    </span>
  );
}
