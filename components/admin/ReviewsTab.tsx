"use client";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { errorMessage, useAdminToken } from "./useAdmin";
import { ImageUploader, type UploadedImage } from "./ImageUploader";
import { Empty, Loading, SmallBtn } from "./ui";

type Review = Doc<"reviews"> & { mediaUrls: string[] };

function ReviewEditor({ review, onClose }: { review?: Review; onClose: () => void }) {
  const token = useAdminToken();
  const save = useMutation(api.reviews.adminSave);
  const products = useQuery(api.products.adminList, { token });
  const r = review;
  const [f, setF] = useState({
    authorName: r?.authorName ?? "", city: r?.city ?? "", rating: String(r?.rating ?? 5), text: r?.text ?? "", locale: r?.locale ?? "fr",
    productId: (r?.productId ?? "") as string, segment: (r?.segment ?? "") as string, source: r?.source ?? "whatsapp",
    published: r?.published ?? true, featured: r?.featured ?? false, reviewDate: new Date(r?.reviewDate ?? Date.now()).toISOString().slice(0, 10),
  });
  const [media, setMedia] = useState<UploadedImage[]>(r ? r.mediaIds.map((id, i) => ({ id, url: r.mediaUrls[i] ?? null })) : []);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="card space-y-5 p-5 md:p-8">
      <div className="flex items-center justify-between"><h2 className="text-h3">{r ? "Modifier l'avis" : "Nouvel avis client"}</h2><SmallBtn onClick={onClose}>Fermer</SmallBtn></div>
      <p className="rounded-xl bg-cyan-50 p-3 text-sm text-cyan-700">Uniquement de vrais avis, avec l'accord du client. Une capture WhatsApp (nom masqué si besoin) ou une photo de la machine livrée rassure beaucoup.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <TextField label="Prénom (et initiale)" value={f.authorName} onChange={set("authorName")} placeholder="Youssef B." />
        <TextField label="Ville" optional="optionnel" value={f.city} onChange={set("city")} />
        <SelectField label="Note" value={f.rating} onChange={set("rating")}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n}/5)</option>)}</SelectField>
        <SelectField label="Produit acheté" value={f.productId} onChange={set("productId")}><option value="">(aucun / général)</option>{products?.map((p) => <option key={p._id} value={p._id}>{p.brand} {p.name} {p.version}</option>)}</SelectField>
        <SelectField label="Profil du client" value={f.segment} onChange={set("segment")}><option value="">(non précisé)</option><option value="beginner">Débutant</option><option value="maker">Sait ce qu'il veut</option><option value="pro">Pro / école</option></SelectField>
        <SelectField label="Source" value={f.source} onChange={set("source")}><option value="whatsapp">WhatsApp</option><option value="google">Google</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="direct">En direct</option></SelectField>
        <SelectField label="Langue du texte" value={f.locale} onChange={set("locale")}><option value="fr">Français</option><option value="en">English</option></SelectField>
        <TextField label="Date de l'avis" type="date" value={f.reviewDate} onChange={set("reviewDate")} />
      </div>
      <TextAreaField label="Texte de l'avis" value={f.text} onChange={set("text")} hint="Copiez les mots du client. Darija écrite en lettres latines acceptée." />
      <ImageUploader images={media} onChange={setMedia} max={4} label="Captures / photos" />
      <div className="flex flex-wrap gap-6 text-sm font-semibold">
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-filament-600" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} />Publié sur le site</label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5 accent-filament-600" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} />Mis en avant</label>
      </div>
      {error && <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm font-semibold text-danger">{error}</p>}
      <Button onClick={async () => {
        try {
          await save({ token, id: r?._id, review: {
            authorName: f.authorName.trim(), city: f.city.trim() || undefined, rating: Number(f.rating), text: f.text.trim(), locale: f.locale as "fr" | "en",
            productId: (f.productId || undefined) as Id<"products"> | undefined, segment: (f.segment || undefined) as Review["segment"],
            mediaIds: media.map((m) => m.id), source: f.source as Review["source"], published: f.published, featured: f.featured, reviewDate: new Date(f.reviewDate).getTime(),
          } });
          onClose();
        } catch (e) { setError(errorMessage(e)); }
      }}>Enregistrer</Button>
    </div>
  );
}

export function ReviewsTab() {
  const token = useAdminToken();
  const reviews = useQuery(api.reviews.adminList, { token });
  const remove = useMutation(api.reviews.adminDelete);
  const [editing, setEditing] = useState<Id<"reviews"> | "new" | null>(null);
  if (reviews === undefined) return <Loading />;
  if (editing) return <ReviewEditor key={editing} review={editing === "new" ? undefined : reviews.find((r) => r._id === editing)} onClose={() => setEditing(null)} />;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">La section « Avis » du site reste masquée tant qu'aucun avis n'est publié.</p>
        <Button onClick={() => setEditing("new")}>+ Ajouter un avis</Button>
      </div>
      {reviews.length === 0 ? <Empty>Aucun avis pour l'instant. Ajoutez celui de vos 3 premiers clients.</Empty> : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <article key={r._id} className="card flex gap-4 p-5">
              {r.mediaUrls[0] && <img src={r.mediaUrls[0]} alt="" className="size-20 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{r.authorName}{r.city ? ` · ${r.city}` : ""} <span className="text-filament-500">{"★".repeat(r.rating)}</span></p>
                <p className="line-clamp-3 text-sm text-muted">{r.text}</p>
                <p className="mt-2 text-xs font-semibold">{r.published ? <span className="text-stock">Publié</span> : <span className="text-muted">Brouillon</span>}{r.featured ? " · Mis en avant" : ""}</p>
                <div className="mt-3 flex gap-2"><SmallBtn onClick={() => setEditing(r._id)}>Modifier</SmallBtn><SmallBtn onClick={() => confirm("Supprimer cet avis ?") && remove({ token, id: r._id })}>Supprimer</SmallBtn></div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
