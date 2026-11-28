import { useQuery } from "convex/react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { CheckIcon, WhatsAppIcon } from "../components/Icons";
import { BRAND, formatMad, whatsappLink } from "../config";
import { track } from "../lib/tracking";
import { usePageTitle } from "../lib/types";

export default function ThankYouPage() {
  usePageTitle("Merci pour votre commande");
  const { orderNumber = "" } = useParams();
  const order = useQuery(api.orders.getPublicSummary, { orderNumber });

  if (order === undefined) {
    return <div className="container-page max-w-2xl py-16"><div className="card h-80 animate-pulse bg-stone-100" /></div>;
  }

  const waMessage = order
    ? `Salam 3dino, je confirme ma commande ${order.orderNumber} : ${order.productName} (${formatMad(order.priceMad)}).`
    : `Salam 3dino, je viens de passer la commande ${orderNumber}.`;

  return (
    <div className="container-page max-w-2xl py-16 text-center">
      <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckIcon className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-stone-900">Merci, commande reçue !</h1>
      {order && (
        <p className="mt-3 text-stone-600">
          Commande <strong>{order.orderNumber}</strong> : {order.productName}, {formatMad(order.priceMad)}
        </p>
      )}
      <p className="mt-4 text-lg text-stone-700">On vous appelle <strong>dans l'heure</strong> pour confirmer.</p>

      <div className="card mt-8 space-y-4 p-6 text-left">
        <h2 className="font-bold text-stone-900">Pour aller plus vite :</h2>
        <p className="text-stone-600">Confirmez directement sur WhatsApp, on vous répond en priorité.</p>
        <a
          href={whatsappLink(waMessage)}
          onClick={() => track("Contact", { content_name: "thank_you_confirm" })}
          target="_blank"
          rel="noreferrer"
          className="btn-whatsapp w-full !py-4 text-lg"
        >
          <WhatsAppIcon /> Confirmer sur WhatsApp
        </a>
      </div>

      <div className="card mt-4 p-6 text-left">
        <h2 className="mb-3 font-bold text-stone-900">La suite :</h2>
        <ol className="space-y-2 text-stone-700">
          <li>1. Appel de confirmation (modèle, adresse, jour de livraison).</li>
          {order?.depositRequired ? (
            <>
              <li>2. Acompte de {BRAND.depositPercent}% pour lancer la commande de votre machine.</li>
              <li>3. Livraison en {BRAND.deliveryPreorder}, on vous tient informé à chaque étape.</li>
              <li>4. Installation, première impression, puis paiement du solde.</li>
            </>
          ) : (
            <>
              <li>2. Livraison en {BRAND.deliveryInStock}.</li>
              <li>3. Installation et première impression ensemble.</li>
              <li>4. Paiement à la livraison.</li>
            </>
          )}
        </ol>
      </div>

      <Link to="/" className="mt-8 inline-block text-sm font-semibold text-brand-700 hover:underline">← Retour à l'accueil</Link>
    </div>
  );
}
