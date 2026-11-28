/** Common setup for every public page: validates the locale, enables static rendering, loads copy + settings. */
import "server-only";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getSettings, getWhatsappNumber } from "@/lib/convex-server";

export async function setupPage(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [settings, whatsapp] = await Promise.all([getSettings(), getWhatsappNumber()]);
  const d = {
    deliveryInStock: settings.deliveryInStock,
    // Settings are stored in French; translate the common unit for English pages.
    deliveryPreorder: locale === "en" ? settings.deliveryPreorder.replace("jours", "days") : settings.deliveryPreorder,
  };
  return { locale: locale as Locale, c: getContent(locale), settings, whatsapp, d };
}
