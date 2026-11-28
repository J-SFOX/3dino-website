import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { AttributionCapture } from "@/components/AttributionCapture";
import { Analytics } from "@/components/tracking/Analytics";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { hreflangOf, localeDir, routing } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getProducts, getSettings, getWhatsappNumber } from "@/lib/convex-server";
import { siteUrl } from "@/lib/seo";
import { isIndexable } from "@/lib/indexing";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationLd } from "@/lib/jsonld";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

export const viewport: Viewport = { themeColor: "#131c27", width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  applicationName: "3dino",
  formatDetection: { telephone: false },
  // Belt and braces with robots.txt: temporary/preview URLs carry noindex on every page.
  ...(isIndexable() ? {} : { robots: { index: false, follow: false } }),
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const c = getContent(locale);
  const [settings, whatsapp, products] = await Promise.all([getSettings(), getWhatsappNumber(), getProducts(locale)]);

  return (
    <html lang={hreflangOf[locale]} dir={localeDir(locale)} className={jakarta.variable}>
      <body>
        <NextIntlClientProvider>
            <JsonLd data={organizationLd({ city: settings.city, email: settings.email, phone: settings.phone, whatsappNumber: whatsapp, sameAs: [settings.instagram, settings.tiktok, settings.facebook].filter((x): x is string => !!x) })} />
            <AttributionCapture />
            <Header c={c} />
            <main id="main">{children}</main>
            <Footer c={c} products={products} settings={settings} />
            <WhatsAppFab number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} />
            <Analytics t={c.consent} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
