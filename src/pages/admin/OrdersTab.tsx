import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Doc } from "../../../convex/_generated/dataModel";
import { WhatsAppIcon } from "../../components/Icons";
import { BRAND, formatMad } from "../../config";

type Status = Doc<"orders">["status"];

export const STATUS_LABELS: Record<Status, string> = {
  new: "Nouvelle",
  confirmed: "Confirmée",
  out_for_delivery: "En livraison",
  delivered: "Livrée (payée)",
  refused: "Refusée",
  cancelled: "Annulée",
};

const STATUS_STYLES: Record<Status, string> = {
  new: "bg-blue-100 text-blue-800",
  confirmed: "bg-indigo-100 text-indigo-800",
  out_for_delivery: "bg-amber-100 text-amber-800",
  delivered: "bg-emerald-100 text-emerald-800",
  refused: "bg-red-100 text-red-800",
  cancelled: "bg-stone-200 text-stone-700",
};

const SOURCE_LABELS: Record<Doc<"orders">["source"], string> = {
  product_page: "Fiche produit",
  quiz: "Quiz",
  whatsapp: "WhatsApp",
  referral: "Parrainage",
  other: "Autre",
};

const FILTERS: (Status | "all")[] = ["all", "new", "confirmed", "out_for_delivery", "delivered", "refused", "cancelled"];

/** Confirmation message in Darija (from strategy/funnel.md). */
function confirmationMessage(o: Doc<"orders">) {
  const firstName = o.fullName.split(" ")[0];
  const payment = o.depositRequired
    ? `7it l'machine ghadi ncommandiwha khassa lik, kayn avance dyal ${BRAND.depositPercent}% (${formatMad(Math.round(o.priceMad * BRAND.depositPercent / 100))}), w lba9i 3end la livraison.`
    : "Lkhlass 3end la livraison.";
  return `Salam ${firstName}, m3ak 3dino. Chokran 3la la commande ${o.orderNumber} dyal ${o.productName} 🙏
Bghit ghir nconfirmé m3ak: l'adresse hiya ${o.address}, ${o.city}? Imta n9dro njiw?
Ghadi njibouha, nmontiwha, w ndirou m3ak l'impression lowla. ${payment}
Wach 3endek chi so2al 3la l'machine?`;
}

function waLinkTo(phone: string, text: string) {
  return `https://wa.me/${phone.replace("+", "")}?text=${encodeURIComponent(text)}`;
}

function Stats({ password }: { password: string }) {
  const stats = useQuery(api.orders.adminStats, { password });
  if (!stats) return <div className="h-24 animate-pulse rounded-2xl bg-stone-200" />;
  const cards = [
    { label: "Commandes", value: stats.total },
    { label: "À confirmer", value: stats.counts.new ?? 0 },
    { label: "Livrées", value: stats.counts.delivered ?? 0 },
    { label: "Taux de livraison", value: stats.deliveryRate === null ? "–" : `${Math.round(stats.deliveryRate * 100)}%` },
    { label: "CA encaissé", value: formatMad(stats.deliveredRevenue) },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {cards.map((c) => (
        <div key={c.label} className="card p-4">
          <p className="text-xs font-medium text-stone-500">{c.label}</p>
          <p className="mt-1 text-xl font-bold text-stone-900">{c.value}</p>
        </div>
      ))}
    </div>
  );
}

function OrderCard({ order, password }: { order: Doc<"orders">; password: string }) {
  const update = useMutation(api.orders.adminUpdate);
  const [note, setNote] = useState(order.adminNote ?? "");
  const [reason, setReason] = useState(order.refusalReason ?? "");
  const date = new Date(order._creationTime).toLocaleString("fr-MA", { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">{order.orderNumber} · {date} · {SOURCE_LABELS[order.source]}</p>
          <p className="text-lg font-bold text-stone-900">{order.productName}</p>
          <p className="text-sm font-semibold text-stone-700">
            {formatMad(order.priceMad)} ·{" "}
            {order.fulfillment === "stock" ? (
              <span className="text-emerald-700">En stock</span>
            ) : (
              <span className="text-amber-700">Sur commande, acompte {BRAND.depositPercent}% requis</span>
            )}
          </p>
        </div>
        <select
          value={order.status}
          onChange={(e) => update({ password, id: order._id, status: e.target.value as Status })}
          className={`rounded-lg border-0 px-3 py-2 text-sm font-semibold ${STATUS_STYLES[order.status]}`}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-1 rounded-xl bg-stone-50 p-4 text-sm text-stone-700 sm:grid-cols-2">
        <p><span className="text-stone-500">Client :</span> {order.fullName}</p>
        <p><span className="text-stone-500">Tél :</span> <a href={`tel:${order.phone}`} className="font-medium text-brand-700">{order.phone}</a></p>
        <p><span className="text-stone-500">Ville :</span> {order.city}</p>
        <p><span className="text-stone-500">Adresse :</span> {order.address}</p>
        {order.preferredDay && <p><span className="text-stone-500">Jour souhaité :</span> {order.preferredDay}</p>}
        {order.quizSummary && <p className="sm:col-span-2"><span className="text-stone-500">Quiz :</span> {order.quizSummary}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={waLinkTo(order.phone, confirmationMessage(order))} target="_blank" rel="noreferrer" className="btn-whatsapp !px-4 !py-2 text-sm">
          <WhatsAppIcon /> Message de confirmation
        </a>
        <a href={`tel:${order.phone}`} className="btn-outline !px-4 !py-2 text-sm">📞 Appeler</a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Note interne</label>
          <textarea
            className="input min-h-20 text-sm"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => note !== (order.adminNote ?? "") && update({ password, id: order._id, adminNote: note })}
            placeholder="Ex : rappeler samedi, veut du filament blanc..."
          />
        </div>
        {(order.status === "refused" || order.status === "cancelled") && (
          <div>
            <label className="label">Raison du refus / annulation</label>
            <textarea
              className="input min-h-20 text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => reason !== (order.refusalReason ?? "") && update({ password, id: order._id, refusalReason: reason })}
              placeholder="Ex : trop cher, pas joignable, a acheté ailleurs..."
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersTab({ password }: { password: string }) {
  const [filter, setFilter] = useState<Status | "all">("all");
  const orders = useQuery(api.orders.adminList, { password, status: filter === "all" ? undefined : filter });

  return (
    <div className="space-y-6">
      <Stats password={password} />
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === f ? "bg-stone-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200"}`}
          >
            {f === "all" ? "Toutes" : STATUS_LABELS[f]}
          </button>
        ))}
      </div>
      {orders === undefined ? (
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
      ) : orders.length === 0 ? (
        <p className="card p-10 text-center text-stone-500">Aucune commande ici pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => <OrderCard key={o._id} order={o} password={password} />)}
        </div>
      )}
    </div>
  );
}
