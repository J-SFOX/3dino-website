import { cn } from "@/lib/cn";

/** Brand signature: four process-ink bars (cyan, magenta, yellow, key). Decorative only. */
export function CmykStripe({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-1 w-16 overflow-hidden rounded-full", className)}>
      <span className="flex-1 bg-cmyk-c" />
      <span className="flex-1 bg-cmyk-m" />
      <span className="flex-1 bg-cmyk-y" />
      <span className="flex-1 bg-cmyk-k" />
    </span>
  );
}
