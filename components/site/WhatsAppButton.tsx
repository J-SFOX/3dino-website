import { buttonClass, type ButtonVariant } from "@/components/ui/Button";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";
import { TrackedLink } from "./TrackedLink";

/** WhatsApp CTA with a pre-filled message; `placement` is sent to analytics to know which button works. */
export function WhatsAppButton({ number, message, label, placement, variant = "whatsapp", size, className }: { number: string; message: string; label: string; placement: string; variant?: ButtonVariant; size?: "md" | "lg"; className?: string }) {
  return (
    <TrackedLink event="whatsapp_click" params={{ placement }} href={whatsappLink(number, message)} target="_blank" rel="noopener" className={buttonClass(variant, size, className)}>
      <WhatsAppIcon /> {label}
    </TrackedLink>
  );
}
