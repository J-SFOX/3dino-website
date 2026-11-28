import { BRAND } from "../config";
import { usePageTitle } from "../lib/types";

export default function PolicyPage() {
  usePageTitle("Livraison & garantie");
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="mb-8 text-3xl font-extrabold text-stone-900 sm:text-4xl">Livraison, paiement & garantie</h1>
      <div className="space-y-8 text-stone-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-stone-900">Livraison</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Modèles en stock : livraison en {BRAND.deliveryInStock} à {BRAND.city} et environs.</li>
            <li>Modèles sur commande : {BRAND.deliveryPreorder}, avec des nouvelles à chaque étape.</li>
            <li>Autres villes : contactez-nous sur WhatsApp pour les délais et conditions.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-stone-900">Paiement</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Modèles en stock : paiement à la livraison, après test de la machine devant vous.</li>
            <li>Modèles sur commande : acompte de {BRAND.depositPercent}% après confirmation, solde à la livraison.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-stone-900">Garantie</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Machines neuves et originales, couvertes par la garantie du constructeur.</li>
            <li>Défaut de fabrication : on vous accompagne dans la prise en charge par la marque.</li>
            <li>Les dommages liés à une mauvaise utilisation ne sont pas couverts.</li>
          </ul>
        </section>
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-5 text-sm text-stone-500">
          Brouillon : à faire valider (durée exacte de garantie, conditions de retour, mentions légales une fois la société créée).
        </p>
      </div>
    </div>
  );
}
