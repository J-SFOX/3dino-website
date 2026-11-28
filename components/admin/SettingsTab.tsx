"use client";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { errorMessage, useAdminToken } from "./useAdmin";
import { Loading } from "./ui";

const FIELDS = [
  ["whatsappNumber", "Numéro WhatsApp Business", "Format international sans + ni espaces : 2126XXXXXXXX"],
  ["phone", "Téléphone affiché", "Ex. 06 12 34 56 78"],
  ["email", "E-mail de contact", ""],
  ["city", "Ville (base)", ""],
  ["deliveryInStock", "Délai si en stock", "Ex. 24–48h"],
  ["deliveryPreorder", "Délai si sur commande", "Ex. 7–14 jours"],
  ["openingHours", "Horaires du support", "Ex. Tous les jours, 9h–21h"],
  ["instagram", "Instagram (URL)", ""],
  ["tiktok", "TikTok (URL)", ""],
  ["facebook", "Facebook (URL)", ""],
] as const;
type Key = (typeof FIELDS)[number][0];

export function SettingsTab() {
  const token = useAdminToken();
  const settings = useQuery(api.settings.get);
  const save = useMutation(api.settings.adminSave);
  const [f, setF] = useState<Record<Key, string> | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (settings && !f) setF(Object.fromEntries(FIELDS.map(([k]) => [k, (settings as Record<string, string | undefined>)[k] ?? ""])) as Record<Key, string>);
  }, [settings, f]);
  if (!f) return <Loading />;
  return (
    <form className="card max-w-3xl space-y-5 p-5 md:p-8" onSubmit={async (e) => {
      e.preventDefault();
      setMsg("");
      try {
        const opt = (k: Key) => f[k].trim() || undefined;
        await save({ token, settings: { whatsappNumber: f.whatsappNumber, city: f.city || "Casablanca", deliveryInStock: f.deliveryInStock || "24–48h", deliveryPreorder: f.deliveryPreorder || "7–14 jours", phone: opt("phone"), email: opt("email"), openingHours: opt("openingHours"), instagram: opt("instagram"), tiktok: opt("tiktok"), facebook: opt("facebook") } });
        setMsg("Enregistré. Le site se met à jour en quelques minutes.");
      } catch (err) { setMsg(errorMessage(err)); }
    }}>
      <h2 className="text-h3">Réglages du site</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map(([k, label, hint]) => <TextField key={k} label={label} hint={hint || undefined} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
      </div>
      <Button type="submit">Enregistrer</Button>
      {msg && <p role="status" className="text-sm font-semibold text-ink-soft">{msg}</p>}
    </form>
  );
}
