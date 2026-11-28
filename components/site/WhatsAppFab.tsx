import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";
import { TrackedLink } from "./TrackedLink";

/** Floating WhatsApp button on every page (above the sticky mobile order bar when present). */
export function WhatsAppFab({ number, message, label }: { number: string; message: string; label: string }) {
  return (
    <TrackedLink
      event="whatsapp_click"
      params={{ placement: "floating" }}
      href={whatsappLink(number, message)}
      target="_blank"
      rel="noopener"
      aria-label={label}
      className="fixed right-4 bottom-[calc(1rem+var(--sticky-cta-h,0px))] z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-ink shadow-soft transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <WhatsAppIcon className="size-7" />
    </TrackedLink>
  );
}
