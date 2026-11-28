import { LegalPage } from "@/components/site/LegalPage";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/confidentialite">) {
  const { locale } = await params;
  const doc = getContent(locale).legal.privacy;
  return buildMetadata({ locale: locale as Locale, href: "/confidentialite", title: `${doc.h1} | 3dino`, description: doc.body[0].slice(0, 155) });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/confidentialite">) {
  const { c } = await setupPage(params);
  return <LegalPage c={c} doc={c.legal.privacy} />;
}
