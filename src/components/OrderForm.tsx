import { useMutation } from "convex/react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { BRAND, formatMad } from "../config";
import { track } from "../lib/tracking";
import { errorMessage, fullProductName, type Product } from "../lib/types";
import { CashIcon } from "./Icons";

type Source = "product_page" | "quiz";

export default function OrderForm({
  product,
  source = "product_page",
  quizSummary,
}: {
  product: Product;
  source?: Source;
  quizSummary?: string;
}) {
  const createOrder = useMutation(api.orders.create);
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", phone: "", city: "", address: "", preferredDay: "", website: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPreorder = product.availability === "preorder";
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { orderNumber } = await createOrder({
        productId: product._id,
        fullName: form.fullName,
        phone: form.phone,
        city: form.city,
        address: form.address,
        preferredDay: form.preferredDay || undefined,
        source,
        quizSummary,
        website: form.website || undefined,
      });
      track("Purchase", {
        value: product.priceMad,
        content_name: fullProductName(product),
        content_ids: product.slug,
        order_id: orderNumber,
      });
      navigate(`/merci/${orderNumber}`);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  if (product.availability === "unavailable") {
    return (
      <div className="card p-6 text-stone-600">
        Ce modèle n'est pas disponible pour le moment. Écrivez-nous sur WhatsApp : on vous propose une alternative.
      </div>
    );
  }

  return (
    <form id="commander" onSubmit={onSubmit} className="card scroll-mt-28 space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-bold text-stone-900">Commander : paiement à la livraison</h2>
        <p className="mt-1 text-sm text-stone-600">
          Aucun paiement en ligne. On vous appelle pour confirmer, puis on livre et on installe.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-3 text-sm">
        <span className="font-medium text-stone-700">{fullProductName(product)}</span>
        <span className="font-bold text-stone-900">{formatMad(product.priceMad)}</span>
      </div>

      {isPreorder && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Modèle sur commande ({BRAND.deliveryPreorder}).</strong> On le commande spécialement pour vous :
          un acompte de {BRAND.depositPercent}% est demandé après la confirmation, le reste à la livraison.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="fullName">Nom complet</label>
          <input id="fullName" className="input" autoComplete="name" required value={form.fullName} onChange={set("fullName")} placeholder="Ex : Youssef El Amrani" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="phone">Téléphone (WhatsApp)</label>
          <input id="phone" className="input" type="tel" inputMode="tel" autoComplete="tel" required value={form.phone} onChange={set("phone")} placeholder="06 12 34 56 78" />
        </div>
        <div>
          <label className="label" htmlFor="city">Ville</label>
          <input id="city" className="input" autoComplete="address-level2" required value={form.city} onChange={set("city")} placeholder="Casablanca" />
        </div>
        <div>
          <label className="label" htmlFor="preferredDay">Jour de livraison souhaité <span className="text-stone-400">(optionnel)</span></label>
          <input id="preferredDay" className="input" value={form.preferredDay} onChange={set("preferredDay")} placeholder="Ex : samedi matin" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="address">Adresse ou quartier</label>
          <input id="address" className="input" autoComplete="street-address" required value={form.address} onChange={set("address")} placeholder="Ex : Maarif, rue ..." />
        </div>
        {/* Honeypot: hidden from humans, bots fill it */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <button type="submit" className="btn-primary w-full !py-4 text-lg" disabled={submitting}>
        <CashIcon />
        {submitting ? "Envoi en cours..." : "Confirmer ma commande"}
      </button>
      <p className="text-center text-xs text-stone-500">
        {isPreorder
          ? "Le solde se paie à la réception, après avoir vu la machine fonctionner."
          : "Vous payez seulement à la réception, après avoir vu la machine fonctionner."}
      </p>
    </form>
  );
}
