"use client";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/cn";
import { useAdminToken } from "./useAdmin";
import { Empty, Loading, waLinkTo } from "./ui";

type Status = Doc<"leads">["status"];
const STATUS: Record<Status, [string, string]> = {
  new: ["Nouvelle", "bg-cyan-50 text-cyan-700"],
  contacted: ["Contactée", "bg-order-50 text-order"],
  won: ["Gagnée", "bg-stock-50 text-stock"],
  lost: ["Perdue", "bg-paper text-ink-soft"],
};
const TYPE: Record<Doc<"leads">["type"], string> = { quote: "Demande de devis", contact: "Message", email_order: "Commande par e-mail" };
const SEGMENT = { beginner: "Débutant", maker: "Sait ce qu'il veut", pro: "Pro / école" } as const;

function LeadCard({ lead }: { lead: Doc<"leads"> }) {
  const token = useAdminToken();
  const update = useMutation(api.leads.adminUpdate);
  const [note, setNote] = useState(lead.adminNote ?? "");
  const date = new Date(lead._creationTime).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Casablanca" });
  return (
    <article className="card space-y-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{TYPE[lead.type]} · {date} · {lead.locale.toUpperCase()}{lead.segment ? ` · ${SEGMENT[lead.segment]}` : ""}</p>
          <h2 className="text-lg font-bold">{lead.name}{lead.company ? ` · ${lead.company}` : ""}</h2>
          {lead.productName && <p className="text-sm font-semibold text-ink-soft">{lead.productName}{lead.quantity ? ` × ${lead.quantity}` : ""}</p>}
        </div>
        <select aria-label="Statut" value={lead.status} onChange={(e) => update({ token, id: lead._id, status: e.target.value as Status })} className={cn("min-h-10 rounded-full border-0 px-4 text-sm font-semibold", STATUS[lead.status][1])}>
          {Object.entries(STATUS).map(([v, [label]]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>
      <p className="rounded-xl bg-paper p-4 text-sm whitespace-pre-line">{lead.message || "(pas de message)"}</p>
      <div className="flex flex-wrap gap-2 text-sm">
        {lead.phone && <a href={waLinkTo(lead.phone, `Salam ${lead.name.split(" ")[0]}, m3ak 3dino 👋`)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-whatsapp px-4 font-semibold text-ink">WhatsApp {lead.phone}</a>}
        {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex min-h-10 items-center rounded-full border border-line-strong bg-white px-4 font-semibold">{lead.email}</a>}
        {lead.city && <span className="inline-flex min-h-10 items-center text-muted">{lead.city}</span>}
      </div>
      <div>
        <label className="label" htmlFor={`ln-${lead._id}`}>Note interne</label>
        <textarea id={`ln-${lead._id}`} className="input min-h-16 text-sm" value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (lead.adminNote ?? "") && update({ token, id: lead._id, adminNote: note })} />
      </div>
    </article>
  );
}

export function LeadsTab() {
  const token = useAdminToken();
  const leads = useQuery(api.leads.adminList, { token });
  if (leads === undefined) return <Loading />;
  if (leads.length === 0) return <Empty>Aucune demande pour le moment. Les devis pros, messages et commandes par e-mail arrivent ici.</Empty>;
  return <div className="space-y-4">{leads.map((l) => <LeadCard key={l._id} lead={l} />)}</div>;
}
