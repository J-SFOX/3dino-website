import { LegalPage } from "@/components/site/LegalPage";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/mentions-legales">) {
  const { locale } = await params;
  const doc = getContent(locale).legal.notice;
  return buildMetadata({ locale: locale as Locale, href: "/mentions-legales", title: `${doc.h1} | 3dino`, description: doc.body[0].slice(0, 155) });
}

export default async function LegalNoticePage({ params }: PageProps<"/[locale]/mentions-legales">) {
  const { c } = await setupPage(params);
  return <LegalPage c={c} doc={c.legal.notice} />;
}
