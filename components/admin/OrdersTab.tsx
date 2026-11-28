"use client";
import { useConvex, useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { DEPOSIT_PERCENT } from "@/lib/business";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useAdminToken } from "./useAdmin";
import { downloadText, Empty, Loading, Pill, SmallBtn, StatCard, waLinkTo } from "./ui";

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
  new: "bg-cyan-50 text-cyan-700",
  confirmed: "bg-filament-50 text-filament-700",
  out_for_delivery: "bg-order-50 text-order",
  delivered: "bg-stock-50 text-stock",
  refused: "bg-danger-50 text-danger",
  cancelled: "bg-paper text-ink-soft",
};

const SOURCE_LABELS: Record<Doc<"orders">["source"], string> = {
  product_page: "Fiche produit",
  quiz: "Quiz",
  whatsapp: "WhatsApp",
  referral: "Parrainage",
  other: "Autre",
};

const FILTERS: (Status | "all")[] = ["all", "new", "confirmed", "out_for_delivery", "delivered", "refused", "cancelled"];

/** Confirmation message in Darija (strategy/funnel.md). */
function confirmationMessage(o: Doc<"orders">) {
  const firstName = o.fullName.split(" ")[0];
  const payment = o.depositRequired
    ? `7it l'machine ghadi ncommandiwha khassa lik, kayn avance dyal ${DEPOSIT_PERCENT}% (${formatMad(Math.round((o.priceMad * DEPOSIT_PERCENT) / 100))}), w lba9i 3end la livraison.`
    : "Lkhlass 3end la livraison.";
  return `Salam ${firstName}, m3ak 3dino. Chokran 3la la commande ${o.orderNumber} dyal ${o.productName} 🙏
Bghit ghir nconfirmé m3ak: l'adresse hiya ${o.address}, ${o.city}? Imta n9dro njiw?
Ghadi njibouha, nmontiwha, w ndirou m3ak l'impression lowla. ${payment}
Wach 3endek chi so2al 3la l'machine?`;
}

function Stats() {
  const token = useAdminToken();
  const stats = useQuery(api.admin.stats, { token });
  if (!stats) return <div className="h-24 animate-pulse rounded-card bg-line/60" />;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard label="Commandes" value={stats.total} />
      <StatCard label="À confirmer" value={stats.counts.new ?? 0} />
      <StatCard label="Livrées" value={stats.counts.delivered ?? 0} />
      <StatCard label="Taux de livraison" value={stats.deliveryRate === null ? "–" : `${Math.round(stats.deliveryRate * 100)} %`} />
      <StatCard label="CA encaissé" value={formatMad(stats.deliveredRevenue)} />
      <StatCard label="Demandes à traiter" value={stats.newLeads} />
    </div>
  );
}

function OrderCard({ order }: { order: Doc<"orders"> }) {
  const token = useAdminToken();
  const update = useMutation(api.orders.adminUpdate);
  const [note, setNote] = useState(order.adminNote ?? "");
  const [reason, setReason] = useState(order.refusalReason ?? "");
  const date = new Date(order._creationTime).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Casablanca" });
  const a = order.attribution;
  const origin = [a?.utmSource, a?.utmCampaign].filter(Boolean).join(" / ") || (a?.referrer ? new URL(a.referrer).hostname : "direct");

  return (
    <article className="card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            {order.orderNumber} · {date} · {SOURCE_LABELS[order.source]} · {order.locale.toUpperCase()} · origine : {origin}
          </p>
          <h2 className="text-lg font-bold">{order.productName}</h2>
          <p className="text-sm font-semibold text-ink-soft">
            {formatMad(order.priceMad)} ·{" "}
            {order.fulfillment === "stock" ? <span className="text-stock">En stock</span> : <span className="text-order">Sur commande : acompte {DEPOSIT_PERCENT} % à encaisser</span>}
          </p>
        </div>
        <label className="sr-only" htmlFor={`st-${order._id}`}>Statut</label>
        <select
          id={`st-${order._id}`}
          value={order.status}
          onChange={(e) => update({ token, id: order._id, status: e.target.value as Status })}
          className={cn("min-h-10 rounded-full border-0 px-4 text-sm font-semibold", STATUS_STYLES[order.status])}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <dl className="grid gap-x-6 gap-y-1 rounded-xl bg-paper p-4 text-sm sm:grid-cols-2">
        <div><dt className="inline text-muted">Client : </dt><dd className="inline">{order.fullName}</dd></div>
        <div><dt className="inline text-muted">Tél : </dt><dd className="inline"><a href={`tel:${order.phone}`} className="font-semibold text-cyan-600">{order.phone}</a></dd></div>
        <div><dt className="inline text-muted">Ville : </dt><dd className="inline">{order.city}</dd></div>
        <div><dt className="inline text-muted">Adresse : </dt><dd className="inline">{order.address}</dd></div>
        {order.email && <div><dt className="inline text-muted">E-mail : </dt><dd className="inline">{order.email}</dd></div>}
        {order.preferredDay && <div><dt className="inline text-muted">Jour souhaité : </dt><dd className="inline">{order.preferredDay}</dd></div>}
        {order.note && <div className="sm:col-span-2"><dt className="inline text-muted">Message : </dt><dd className="inline">{order.note}</dd></div>}
        {order.quizSummary && <div className="sm:col-span-2"><dt className="inline text-muted">Quiz : </dt><dd className="inline">{order.quizSummary}</dd></div>}
      </dl>

      <div className="flex flex-wrap gap-2">
        <a href={waLinkTo(order.phone, confirmationMessage(order))} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-whatsapp px-4 text-sm font-semibold text-ink">
          Message de confirmation WhatsApp
        </a>
        <a href={`tel:${order.phone}`} className="inline-flex min-h-10 items-center rounded-full border border-line-strong bg-white px-4 text-sm font-semibold">Appeler</a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`note-${order._id}`}>Note interne</label>
          <textarea id={`note-${order._id}`} className="input min-h-20 text-sm" value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (order.adminNote ?? "") && update({ token, id: order._id, adminNote: note })} placeholder="Ex : rappeler samedi, veut du filament blanc…" />
        </div>
        {(order.status === "refused" || order.status === "cancelled") && (
          <div>
            <label className="label" htmlFor={`reason-${order._id}`}>Raison du refus / annulation</label>
            <textarea id={`reason-${order._id}`} className="input min-h-20 text-sm" value={reason} onChange={(e) => setReason(e.target.value)} onBlur={() => reason !== (order.refusalReason ?? "") && update({ token, id: order._id, refusalReason: reason })} placeholder="Ex : trop cher, injoignable, a acheté ailleurs…" />
          </div>
        )}
      </div>
    </article>
  );
}

export function OrdersTab() {
  const token = useAdminToken();
  const convex = useConvex();
  const [filter, setFilter] = useState<Status | "all">("all");
  const orders = useQuery(api.orders.adminList, { token, status: filter === "all" ? undefined : filter });

  return (
    <div className="space-y-6">
      <Stats />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>{f === "all" ? "Toutes" : STATUS_LABELS[f]}</Pill>
          ))}
        </div>
        <SmallBtn onClick={async () => downloadText(`3dino-commandes-${new Date().toISOString().slice(0, 10)}.csv`, await convex.query(api.orders.adminExportCsv, { token }))}>
          Exporter CSV
        </SmallBtn>
      </div>
      {orders === undefined ? <Loading /> : orders.length === 0 ? <Empty>Aucune commande ici pour le moment.</Empty> : (
        <div className="space-y-4">{orders.map((o) => <OrderCard key={o._id} order={o} />)}</div>
      )}
    </div>
  );
}
