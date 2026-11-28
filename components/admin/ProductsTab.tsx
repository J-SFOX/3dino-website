"use client";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";
import { errorMessage, useAdminToken } from "./useAdmin";
import { ImageUploader, type UploadedImage } from "./ImageUploader";
import { Loading, SmallBtn } from "./ui";

type Product = Doc<"products">;
type Localized = Product["i18n"]["fr"];
type AdminProduct = Product & { imageUrls: UploadedImage[] };

// ----- line-based text formats (easy to edit for the team) -----
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const specsToText = (specs: Localized["specs"]) => specs.map((s) => `${s.label} : ${s.value}`).join("\n");
const textToSpecs = (t: string) => lines(t).map((l) => { const [label, ...rest] = l.split(":"); return { label: label.trim(), value: rest.join(":").trim() }; }).filter((s) => s.label && s.value);
const faqsToText = (faqs: Localized["faqs"]) => faqs.map((f) => `Q: ${f.q}\nR: ${f.a}`).join("\n\n");
const textToFaqs = (t: string) => t.split(/\n\s*\n/).map((b) => { const q = b.match(/^Q:\s*(.+)$/m)?.[1]?.trim(); const a = b.match(/^R:\s*([\s\S]+)$/m)?.[1]?.trim(); return q && a ? { q, a } : null; }).filter((x): x is { q: string; a: string } => !!x);

type LocForm = { shortDescription: string; description: string; highlights: string; bestFor: string; inTheBox: string; specs: string; faqs: string; seoTitle: string; seoDescription: string };
const emptyLoc: LocForm = { shortDescription: "", description: "", highlights: "", bestFor: "", inTheBox: "", specs: "", faqs: "", seoTitle: "", seoDescription: "" };
const locToForm = (l?: Localized): LocForm => l ? { shortDescription: l.shortDescription, description: l.description, highlights: l.highlights.join("\n"), bestFor: l.bestFor.join("\n"), inTheBox: l.inTheBox.join("\n"), specs: specsToText(l.specs), faqs: faqsToText(l.faqs), seoTitle: l.seoTitle ?? "", seoDescription: l.seoDescription ?? "" } : emptyLoc;
const formToLoc = (f: LocForm): Localized => ({ shortDescription: f.shortDescription.trim(), description: f.description.trim(), highlights: lines(f.highlights), bestFor: lines(f.bestFor), inTheBox: lines(f.inTheBox), specs: textToSpecs(f.specs), faqs: textToFaqs(f.faqs), seoTitle: f.seoTitle.trim() || undefined, seoDescription: f.seoDescription.trim() || undefined });

function LocalizedFields({ value, onChange, lang }: { value: LocForm; onChange: (v: LocForm) => void; lang: "fr" | "en" }) {
  const set = (k: keyof LocForm) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  const en = lang === "en";
  return (
    <div className="grid gap-4">
      <TextAreaField label={en ? "Short description (cards, 1–2 lines)" : "Description courte (cartes, 1–2 lignes)"} value={value.shortDescription} onChange={set("shortDescription")} rows={2} />
      <TextAreaField label={en ? "Full description (Markdown)" : "Description complète (Markdown)"} value={value.description} onChange={set("description")} rows={6} />
      <div className="grid gap-4 md:grid-cols-3">
        <TextAreaField label={en ? "Highlights (1 per line)" : "Points forts (1 par ligne)"} value={value.highlights} onChange={set("highlights")} />
        <TextAreaField label={en ? "Best for (1 per line)" : "Idéale pour (1 par ligne)"} value={value.bestFor} onChange={set("bestFor")} />
        <TextAreaField label={en ? "In the box (1 per line)" : "Dans la boîte (1 par ligne)"} value={value.inTheBox} onChange={set("inTheBox")} />
      </div>
      <TextAreaField label={en ? "Specs: one per line, “Label : value”" : "Caractéristiques : une par ligne, « Nom : valeur »"} value={value.specs} onChange={set("specs")} rows={6} />
      <TextAreaField label={en ? "Product FAQ: “Q: …” then “R: …”, blank line between" : "FAQ produit : « Q: … » puis « R: … », ligne vide entre deux"} value={value.faqs} onChange={set("faqs")} rows={6} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label={en ? "SEO title (≤ 60 chars)" : "Titre SEO (≤ 60 caractères)"} optional={en ? "optional" : "optionnel"} value={value.seoTitle} onChange={set("seoTitle")} hint={`${value.seoTitle.length}/60`} />
        <TextField label={en ? "Meta description (≤ 155 chars)" : "Meta description (≤ 155 caractères)"} optional={en ? "optional" : "optionnel"} value={value.seoDescription} onChange={set("seoDescription")} hint={`${value.seoDescription.length}/155`} />
      </div>
    </div>
  );
}

const AUD = [["beginner", "Débutants"], ["maker", "Sait ce qu'il veut"], ["pro", "Pros / écoles"]] as const;

function ProductEditor({ product, onClose }: { product?: AdminProduct; onClose: () => void }) {
  const token = useAdminToken();
  const save = useMutation(api.products.adminSave);
  const remove = useMutation(api.products.adminDelete);
  const p = product;
  const [g, setG] = useState({
    slug: p?.slug ?? "", brand: p?.brand ?? "Bambu Lab", name: p?.name ?? "", version: p?.version ?? "Standalone",
    category: p?.category ?? "printer", priceMad: String(p?.priceMad ?? ""), compareAtPriceMad: String(p?.compareAtPriceMad ?? ""),
    stockQty: String(p?.stockQty ?? 0), preorderEnabled: p?.preorderEnabled ?? true, restockEta: p?.restockEta ?? "",
    visible: p?.visible ?? true, featured: p?.featured ?? false, sortOrder: String(p?.sortOrder ?? 100), videoUrl: p?.videoUrl ?? "",
    level: p?.level ?? "beginner", audiences: p?.audiences ?? ["beginner"], multicolor: p?.multicolor ?? false, buildSize: p?.buildSize ?? "medium",
  });
  const [images, setImages] = useState<UploadedImage[]>(p?.imageUrls ?? []);
  const [fr, setFr] = useState(locToForm(p?.i18n.fr));
  const [en, setEn] = useState(locToForm(p?.i18n.en));
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof g) => (e: { target: { value: string } }) => setG({ ...g, [k]: e.target.value });
  const check = (k: "preorderEnabled" | "visible" | "featured" | "multicolor") => (
    <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-filament-600" checked={g[k]} onChange={(e) => setG({ ...g, [k]: e.target.checked })} />
      {{ preorderEnabled: "Commandable si stock = 0 (« Sur commande »)", visible: "Visible sur le site", featured: "Mise en avant (accueil)", multicolor: "Multicolore" }[k]}
    </label>
  );

  async function submit() {
    setBusy(true);
    setError("");
    try {
      if (!fr.shortDescription.trim()) throw new Error("La description courte FR est obligatoire.");
      const hasEn = en.shortDescription.trim().length > 0;
      await save({
        token,
        id: p?._id,
        product: {
          slug: g.slug, brand: g.brand.trim(), name: g.name.trim(), version: g.version.trim(), category: g.category as Product["category"],
          priceMad: Number(g.priceMad), compareAtPriceMad: g.compareAtPriceMad ? Number(g.compareAtPriceMad) : undefined,
          stockQty: Number(g.stockQty), preorderEnabled: g.preorderEnabled, restockEta: g.restockEta.trim() || undefined,
          visible: g.visible, featured: g.featured, sortOrder: Number(g.sortOrder), imageIds: images.map((i) => i.id),
          videoUrl: g.videoUrl.trim() || undefined, level: g.level as Product["level"], audiences: g.audiences as Product["audiences"],
          multicolor: g.multicolor, buildSize: g.buildSize as Product["buildSize"],
          i18n: { fr: formToLoc(fr), en: hasEn ? formToLoc(en) : undefined },
        },
      });
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card space-y-6 p-5 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-h3">{p ? `Modifier : ${p.brand} ${p.name} ${p.version}` : "Nouveau produit"}</h2>
        <SmallBtn onClick={onClose}>Fermer</SmallBtn>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <TextField label="Marque" value={g.brand} onChange={set("brand")} />
        <TextField label="Modèle" value={g.name} onChange={set("name")} placeholder="A1" />
        <TextField label="Version" value={g.version} onChange={set("version")} placeholder="Combo" />
        <TextField label="Slug (URL)" value={g.slug} onChange={set("slug")} placeholder="bambu-lab-a1-combo" hint="a-z, 0-9, tirets" />
        <TextField label="Prix (DH)" inputMode="numeric" value={g.priceMad} onChange={set("priceMad")} />
        <TextField label="Prix barré (DH)" optional="optionnel" inputMode="numeric" value={g.compareAtPriceMad} onChange={set("compareAtPriceMad")} />
        <TextField label="Stock à Casablanca" inputMode="numeric" value={g.stockQty} onChange={set("stockQty")} />
        <TextField label="Prochain arrivage" optional="optionnel" value={g.restockEta} onChange={set("restockEta")} placeholder="mi-décembre" />
        <SelectField label="Niveau" value={g.level} onChange={set("level")}><option value="beginner">Débutant</option><option value="intermediate">Intermédiaire</option><option value="pro">Pro</option></SelectField>
        <SelectField label="Format" value={g.buildSize} onChange={set("buildSize")}><option value="small">Petit</option><option value="medium">Moyen</option><option value="large">Grand</option></SelectField>
        <SelectField label="Catégorie" value={g.category} onChange={set("category")}><option value="printer">Imprimante</option><option value="filament">Filament</option><option value="accessory">Accessoire</option></SelectField>
        <TextField label="Ordre d'affichage" inputMode="numeric" value={g.sortOrder} onChange={set("sortOrder")} />
      </div>
      <fieldset>
        <legend className="label">Pour qui ? (pages segments, filtres)</legend>
        <div className="flex flex-wrap gap-4">
          {AUD.map(([k, label]) => (
            <label key={k} className="flex min-h-11 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="size-5 accent-filament-600" checked={g.audiences.includes(k)} onChange={(e) => setG({ ...g, audiences: e.target.checked ? [...g.audiences, k] : g.audiences.filter((a) => a !== k) })} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-x-6">{check("visible")}{check("preorderEnabled")}{check("featured")}{check("multicolor")}</div>
      <ImageUploader images={images} onChange={setImages} />
      <TextField label="Vidéo (lien YouTube)" optional="optionnel" value={g.videoUrl} onChange={set("videoUrl")} />

      <div>
        <div className="mb-4 flex gap-2" role="tablist">
          {(["fr", "en"] as const).map((l) => (
            <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={cn("min-h-10 rounded-full px-4 text-sm font-semibold", lang === l ? "bg-ink text-white" : "bg-paper")}>
              {l === "fr" ? "Français (obligatoire)" : "English (optionnel : vide = page EN masquée)"}
            </button>
          ))}
        </div>
        {lang === "fr" ? <LocalizedFields lang="fr" value={fr} onChange={setFr} /> : <LocalizedFields lang="en" value={en} onChange={setEn} />}
      </div>

      {error && <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm font-semibold text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={submit} disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</Button>
        {p && (
          <Button variant="ghost" onClick={async () => { if (confirm("Supprimer ce produit ?")) { try { await remove({ token, id: p._id }); onClose(); } catch (e) { setError(errorMessage(e)); } } }}>
            Supprimer
          </Button>
        )}
      </div>
    </div>
  );
}

export function ProductsTab() {
  const token = useAdminToken();
  const products = useQuery(api.products.adminList, { token });
  const setStock = useMutation(api.products.adminSetStock);
  const [editing, setEditing] = useState<Id<"products"> | "new" | null>(null);
  if (products === undefined) return <Loading />;
  if (editing) return <ProductEditor key={editing} product={editing === "new" ? undefined : products.find((p) => p._id === editing)} onClose={() => setEditing(null)} />;
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setEditing("new")}>+ Nouveau produit</Button></div>
      <div className="overflow-x-auto rounded-card border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-paper text-muted"><tr><th className="p-3">Produit</th><th className="p-3">Prix</th><th className="p-3">Stock</th><th className="p-3">Statut</th><th className="p-3">EN</th><th className="p-3" /></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-t border-line">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="size-12 overflow-hidden rounded-lg bg-paper">{p.imageUrls[0]?.url && <img src={p.imageUrls[0].url} alt="" className="size-full object-cover" />}</div>
                    <div><p className="font-semibold">{p.brand} {p.name} {p.version}</p><p className="text-muted">/{p.slug}</p></div>
                  </div>
                </td>
                <td className="p-3 font-semibold">{formatMad(p.priceMad)}</td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <SmallBtn aria-label="Stock −1" className="min-h-9 px-3" onClick={() => setStock({ token, id: p._id, stockQty: p.stockQty - 1 })}>−</SmallBtn>
                    <span className="w-8 text-center font-bold">{p.stockQty}</span>
                    <SmallBtn aria-label="Stock +1" className="min-h-9 px-3" onClick={() => setStock({ token, id: p._id, stockQty: p.stockQty + 1 })}>+</SmallBtn>
                  </div>
                </td>
                <td className="p-3">{!p.visible ? <span className="text-muted">Masqué</span> : p.stockQty > 0 ? <span className="font-semibold text-stock">En stock</span> : p.preorderEnabled ? <span className="font-semibold text-order">Sur commande</span> : <span className="text-danger">Indisponible</span>}</td>
                <td className="p-3">{p.i18n.en ? "✓" : "–"}</td>
                <td className="p-3 text-right"><SmallBtn onClick={() => setEditing(p._id)}>Modifier</SmallBtn></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
