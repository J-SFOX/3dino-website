import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Logo } from "@/components/brand/Logo";
import { CmykStripe } from "@/components/brand/CmykStripe";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { Section } from "@/components/ui/Section";

/** Internal page to review the design system. Never indexed. */
export const metadata: Metadata = { title: "Styleguide", robots: { index: false, follow: false } };

const swatches = [
  ["ink", "#131C27", "bg-ink"],
  ["ink-soft", "#3B4654", "bg-ink-soft"],
  ["muted", "#5B6675", "bg-muted"],
  ["line", "#E4E7EC", "bg-line"],
  ["paper", "#F6F7F9", "bg-paper"],
  ["filament-500", "#E8590C", "bg-filament-500"],
  ["filament-600 (CTA)", "#CC4A0A", "bg-filament-600"],
  ["cyan-600", "#0E7490", "bg-cyan-600"],
  ["stock", "#15803D", "bg-stock"],
  ["order", "#B45309", "bg-order"],
  ["whatsapp", "#25D366", "bg-whatsapp"],
];

export default async function StyleguidePage({ params }: PageProps<"/[locale]/styleguide">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("styleguide");
  return (
    <main>
      <Section title={t("title")} intro="Plus Jakarta Sans · 4px grid · pill buttons ≥ 48px · cards 16px radius.">
        <div className="flex flex-wrap items-center gap-6">
          <Logo />
          <span className="rounded-xl bg-ink p-3"><Logo inverted /></span>
          <CmykStripe />
        </div>
      </Section>
      <Section tone="paper" title="Couleurs">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([name, hex, cls]) => (
            <div key={name} className="card overflow-hidden">
              <div className={`h-16 ${cls}`} />
              <div className="p-3 text-sm"><p className="font-semibold">{name}</p><p className="text-muted">{hex}</p></div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Typographie">
        <p className="eyebrow">Eyebrow · Imprimantes 3D au Maroc</p>
        <h1 className="text-display mt-3">Votre imprimante 3D, livrée et installée.</h1>
        <h2 className="text-h2 mt-6">Titre de section H2</h2>
        <h3 className="text-h3 mt-4">Titre de carte H3</h3>
        <p className="text-lead mt-4 max-w-2xl">Paragraphe d’introduction : clair, aéré, lisible sur mobile.</p>
        <p className="mt-4 max-w-2xl text-ink-soft">Texte courant 16px. Les prix s’affichent en DH, la livraison en jours ouvrés.</p>
      </Section>
      <Section tone="paper" title="Boutons et badges">
        <div className="flex flex-wrap gap-3">
          <Button>Commander, paiement à la livraison</Button>
          <Button variant="secondary">Voir les imprimantes</Button>
          <Button variant="whatsapp">Conseil sur WhatsApp</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Désactivé</Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge tone="stock" dot>En stock · 24–48h</Badge>
          <Badge tone="order" dot>Sur commande · 7–14 jours</Badge>
          <Badge tone="info">Débutant</Badge>
          <Badge tone="accent">Recommandé</Badge>
          <Badge>Bambu Lab</Badge>
        </div>
      </Section>
      <Section title="Cartes, formulaires, FAQ">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Card>
            <h3 className="text-h3">Formulaire</h3>
            <div className="mt-4 grid gap-4">
              <TextField label="Nom complet" placeholder="Ex. Salma Benali" />
              <TextField label="Téléphone (WhatsApp)" error="Numéro invalide. Exemple : 06 12 34 56 78" defaultValue="0812" />
              <SelectField label="Ville" defaultValue=""><option value="" disabled>Choisir</option><option>Casablanca</option></SelectField>
              <Button className="w-full">Envoyer</Button>
            </div>
          </Card>
          <Accordion items={[{ q: "Je débute, est-ce pour moi ?", a: "Oui : on installe la machine chez vous et on lance la première impression ensemble." }, { q: "Quelle garantie ?", a: "Garantie constructeur contre les défauts de fabrication." }]} />
        </div>
      </Section>
    </main>
  );
}
