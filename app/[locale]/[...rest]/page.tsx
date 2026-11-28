import { notFound } from "next/navigation";

/** Unknown URLs inside a locale render the localized 404 (with header/footer). */
export default function CatchAll() {
  notFound();
}
