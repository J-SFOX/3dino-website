import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "whatsapp" | "ghost" | "light";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  // The only filament-orange element: the main buying action.
  primary: "bg-filament-600 text-white hover:bg-filament-700 focus-visible:outline-filament-600",
  secondary: "border border-line-strong bg-white text-ink hover:border-ink hover:bg-paper focus-visible:outline-cyan-600",
  // Dark text on WhatsApp green (white text fails contrast).
  whatsapp: "bg-whatsapp text-ink hover:bg-whatsapp-hover focus-visible:outline-ink",
  ghost: "text-ink hover:bg-paper focus-visible:outline-cyan-600",
  light: "bg-white text-ink hover:bg-paper focus-visible:outline-white",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 text-[0.9375rem]",
  lg: "min-h-14 px-7 text-base",
};

export function buttonClass(variant: ButtonVariant = "primary", size: Size = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

type CommonProps = { variant?: ButtonVariant; size?: Size; className?: string; children: ReactNode };

/** <button> */
export function Button({ variant, size, className, ...rest }: CommonProps & ComponentProps<"button">) {
  return <button className={buttonClass(variant, size, className)} {...rest} />;
}

/** Internal, locale-aware link styled as a button. */
export function ButtonLink({ variant, size, className, ...rest }: CommonProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/** External link (WhatsApp, mailto, tel) styled as a button. */
export function ButtonA({ variant, size, className, ...rest }: CommonProps & ComponentProps<"a">) {
  return <a className={buttonClass(variant, size, className)} {...rest} />;
}
