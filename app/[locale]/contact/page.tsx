import { LeadForm } from "@/components/order/LeadForm";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Breadcrumbs, PageHero } from "@/components/site/marketing";
import type { Locale } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { setupPage } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  const c = getContent(locale);
  return buildMetadata({ locale: locale as Locale, href: "/contact", title: c.meta.contactTitle, description: c.meta.contactDescription });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { c, whatsapp, settings } = await setupPage(params);
  const t = c.contact;
  return (
    <>
      <Breadcrumbs items={[{ label: c.common.home, href: "/" }, { label: c.nav.contact }]} />
      <PageHero title={t.h1} lead={t.lead} />
      <div className="container-page grid gap-8 pb-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="text-lg font-bold">{t.whatsappTitle}</h2>
            <p className="mt-1 text-muted">{t.whatsappText}</p>
            <WhatsAppButton number={whatsapp} message={c.common.whatsappHello} label={c.common.askWhatsapp} placement="contact" className="mt-4 w-full" />
          </div>
          <dl className="card divide-y divide-line">
            {settings.phone && <div className="p-5"><dt className="text-sm text-muted">{t.phoneTitle}</dt><dd className="font-semibold"><a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></dd></div>}
            {settings.email && <div className="p-5"><dt className="text-sm text-muted">{t.emailTitle}</dt><dd className="font-semibold"><a href={`mailto:${settings.email}`}>{settings.email}</a></dd></div>}
            {settings.openingHours && <div className="p-5"><dt className="text-sm text-muted">{t.hoursTitle}</dt><dd className="font-semibold">{settings.openingHours}</dd></div>}
            <div className="p-5"><dt className="text-sm text-muted">{c.footer.company}</dt><dd className="font-semibold">{settings.city}, Maroc</dd></div>
          </dl>
        </div>
        <div className="card p-6 md:p-8">
          <h2 className="text-h3 mb-5">{t.formTitle}</h2>
          <LeadForm type="contact" t={c.leadForm} />
        </div>
      </div>
    </>
  );
}
