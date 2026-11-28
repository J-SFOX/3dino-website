import { useMutation, useQuery } from "convex/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { AvailabilityBadge } from "../../components/ProductBits";
import { formatMad } from "../../config";
import { errorMessage, type Product } from "../../lib/types";

type AdminProduct = Product; // same shape (imageUrls + availability)

type Draft = {
  slug: string;
  name: string;
  brand: string;
  version: string;
  priceMad: string;
  compareAtPriceMad: string;
  stockQty: string;
  preorderEnabled: boolean;
  visible: boolean;
  sortOrder: string;
  shortDescription: string;
  description: string;
  highlights: string; // one per line
  specs: string; // "Label: value" per line
  imageIds: Id<"_storage">[];
  imageUrls: string[];
  videoUrl: string;
  level: "beginner" | "intermediate" | "pro";
  multicolor: boolean;
  buildSize: "small" | "medium" | "large";
};

function toDraft(p?: AdminProduct): Draft {
  return {
    slug: p?.slug ?? "",
    name: p?.name ?? "",
    brand: p?.brand ?? "Bambu Lab",
    version: p?.version ?? "",
    priceMad: p ? String(p.priceMad) : "",
    compareAtPriceMad: p?.compareAtPriceMad ? String(p.compareAtPriceMad) : "",
    stockQty: p ? String(p.stockQty) : "0",
    preorderEnabled: p?.preorderEnabled ?? true,
    visible: p?.visible ?? true,
    sortOrder: p ? String(p.sortOrder) : "100",
    shortDescription: p?.shortDescription ?? "",
    description: p?.description ?? "",
    highlights: p?.highlights.join("\n") ?? "",
    specs: p?.specs.map((s) => `${s.label}: ${s.value}`).join("\n") ?? "",
    imageIds: p?.imageIds ?? [],
    imageUrls: p?.imageUrls ?? [],
    videoUrl: p?.videoUrl ?? "",
    level: p?.level ?? "beginner",
    multicolor: p?.multicolor ?? false,
    buildSize: p?.buildSize ?? "medium",
  };
}

function QuickRow({ product, password, onEdit }: { product: AdminProduct; password: string; onEdit: () => void }) {
  const save = useMutation(api.products.adminSave);
  const { _id, _creationTime, imageUrls, availability, ...fields } = product;
  void _creationTime;
  void imageUrls;
  void availability;
  const patch = (changes: Partial<typeof fields>) => save({ password, id: _id, product: { ...fields, ...changes } });

  return (
    <div className="card flex flex-wrap items-center gap-4 p-4">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
        {product.imageUrls[0] && <img src={product.imageUrls[0]} alt="" className="h-full w-full object-contain" />}
      </div>
      <div className="min-w-48 flex-1">
        <p className="font-bold text-stone-900">{product.brand} {product.name} {product.version}</p>
        <div className="mt-1 flex items-center gap-2">
          <AvailabilityBadge availability={product.availability} />
          {!product.visible && <span className="text-xs font-semibold text-stone-500">Masqué</span>}
        </div>
      </div>
      <label className="text-sm">
        <span className="block text-xs text-stone-500">Prix (DH)</span>
        <input
          type="number"
          defaultValue={product.priceMad}
          onBlur={(e) => Number(e.target.value) !== product.priceMad && patch({ priceMad: Number(e.target.value) })}
          className="input w-28 !py-2 text-sm"
        />
      </label>
      <label className="text-sm">
        <span className="block text-xs text-stone-500">Stock Casa</span>
        <input
          type="number"
          min={0}
          defaultValue={product.stockQty}
          onBlur={(e) => Number(e.target.value) !== product.stockQty && patch({ stockQty: Math.max(0, Number(e.target.value)) })}
          className="input w-20 !py-2 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-stone-700">
        <input type="checkbox" checked={product.preorderEnabled} onChange={(e) => patch({ preorderEnabled: e.target.checked })} />
        Pré-commande
      </label>
      <label className="flex items-center gap-2 text-sm text-stone-700">
        <input type="checkbox" checked={product.visible} onChange={(e) => patch({ visible: e.target.checked })} />
        Visible
      </label>
      <button onClick={onEdit} className="btn-outline !px-4 !py-2 text-sm">Modifier</button>
    </div>
  );
}

function Editor({ product, password, onClose }: { product?: AdminProduct; password: string; onClose: () => void }) {
  const save = useMutation(api.products.adminSave);
  const remove = useMutation(api.products.adminDelete);
  const generateUploadUrl = useMutation(api.products.adminGenerateUploadUrl);
  const [d, setD] = useState<Draft>(() => toDraft(product));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((x) => ({ ...x, [key]: value }));
  const text = (key: keyof Draft) => (e: { target: { value: string } }) => set(key, e.target.value as never);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const url = await generateUploadUrl({ password });
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
        const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
        setD((x) => ({ ...x, imageIds: [...x.imageIds, storageId], imageUrls: [...x.imageUrls, URL.createObjectURL(file)] }));
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function removeImage(i: number) {
    setD((x) => ({ ...x, imageIds: x.imageIds.filter((_, j) => j !== i), imageUrls: x.imageUrls.filter((_, j) => j !== i) }));
  }

  function makeMain(i: number) {
    setD((x) => ({
      ...x,
      imageIds: [x.imageIds[i], ...x.imageIds.filter((_, j) => j !== i)],
      imageUrls: [x.imageUrls[i], ...x.imageUrls.filter((_, j) => j !== i)],
    }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await save({
        password,
        id: product?._id,
        product: {
          slug: d.slug,
          name: d.name.trim(),
          brand: d.brand.trim(),
          version: d.version.trim(),
          priceMad: Number(d.priceMad),
          compareAtPriceMad: d.compareAtPriceMad ? Number(d.compareAtPriceMad) : undefined,
          stockQty: Math.max(0, Number(d.stockQty) || 0),
          preorderEnabled: d.preorderEnabled,
          visible: d.visible,
          sortOrder: Number(d.sortOrder) || 0,
          shortDescription: d.shortDescription.trim(),
          description: d.description.trim(),
          highlights: d.highlights.split("\n").map((l) => l.trim()).filter(Boolean),
          specs: d.specs
            .split("\n")
            .map((l) => l.split(":"))
            .filter((parts) => parts.length >= 2 && parts[0].trim())
            .map(([label, ...rest]) => ({ label: label.trim(), value: rest.join(":").trim() })),
          imageIds: d.imageIds,
          videoUrl: d.videoUrl.trim() || undefined,
          level: d.level,
          multicolor: d.multicolor,
          buildSize: d.buildSize,
        },
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!product || !confirm("Supprimer ce produit définitivement ?")) return;
    try {
      await remove({ password, id: product._id });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const field = (label: string, el: ReactNode, wide = false) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label className="label">{label}</label>
      {el}
    </div>
  );

  return (
    <form onSubmit={submit} className="card space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-stone-900">{product ? "Modifier le produit" : "Nouveau produit"}</h2>
        <button type="button" onClick={onClose} className="text-sm font-medium text-stone-500 hover:text-stone-900">✕ Fermer</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {field("Marque", <input className="input" required value={d.brand} onChange={text("brand")} />)}
        {field("Modèle", <input className="input" required value={d.name} onChange={text("name")} placeholder="P2S" />)}
        {field("Version", <input className="input" value={d.version} onChange={text("version")} placeholder="Combo" />)}
        {field("Slug (URL)", <input className="input" required value={d.slug} onChange={text("slug")} placeholder="bambu-lab-p2s-combo" />)}
        {field("Prix (DH)", <input className="input" type="number" required min={0} value={d.priceMad} onChange={text("priceMad")} />)}
        {field("Prix barré (optionnel)", <input className="input" type="number" min={0} value={d.compareAtPriceMad} onChange={text("compareAtPriceMad")} />)}
        {field("Stock à Casablanca", <input className="input" type="number" min={0} value={d.stockQty} onChange={text("stockQty")} />)}
        {field("Ordre d'affichage", <input className="input" type="number" value={d.sortOrder} onChange={text("sortOrder")} />)}
        <div className="flex flex-wrap gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.preorderEnabled} onChange={(e) => set("preorderEnabled", e.target.checked)} /> Pré-commande autorisée quand stock = 0</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.visible} onChange={(e) => set("visible", e.target.checked)} /> Visible sur le site</label>
        </div>
        {field("Description courte", <textarea className="input min-h-20" value={d.shortDescription} onChange={text("shortDescription")} />, true)}
        {field("Description complète", <textarea className="input min-h-32" value={d.description} onChange={text("description")} />, true)}
        {field("Points forts (un par ligne)", <textarea className="input min-h-28" value={d.highlights} onChange={text("highlights")} placeholder={"Imprime jusqu'à 4 couleurs\nInstallation en 15 minutes"} />, true)}
        {field("Caractéristiques (« Nom: valeur », une par ligne)", <textarea className="input min-h-28 font-mono text-sm" value={d.specs} onChange={text("specs")} placeholder={"Volume d'impression: 256 × 256 × 256 mm\nVitesse max: 500 mm/s"} />, true)}
        {field("Lien vidéo (Instagram, TikTok, YouTube)", <input className="input" value={d.videoUrl} onChange={text("videoUrl")} />, true)}
      </div>

      <fieldset className="rounded-xl bg-stone-50 p-4">
        <legend className="px-1 text-sm font-semibold text-stone-700">Pour le quiz</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("Niveau", (
            <select className="input" value={d.level} onChange={(e) => set("level", e.target.value as Draft["level"])}>
              <option value="beginner">Débutant</option>
              <option value="intermediate">Intermédiaire</option>
              <option value="pro">Pro</option>
            </select>
          ))}
          {field("Taille d'impression", (
            <select className="input" value={d.buildSize} onChange={(e) => set("buildSize", e.target.value as Draft["buildSize"])}>
              <option value="small">Petite</option>
              <option value="medium">Moyenne</option>
              <option value="large">Grande</option>
            </select>
          ))}
          <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={d.multicolor} onChange={(e) => set("multicolor", e.target.checked)} /> Multi-couleurs</label>
        </div>
      </fieldset>

      <div>
        <p className="label">Photos (la première est la photo principale)</p>
        <div className="flex flex-wrap gap-3">
          {d.imageUrls.map((url, i) => (
            <div key={url} className="relative h-28 w-28 overflow-hidden rounded-xl border border-stone-200 bg-white">
              <img src={url} alt="" className="h-full w-full object-contain" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 px-2 py-1 text-xs text-white">
                {i === 0 ? <span>Principale</span> : <button type="button" onClick={() => makeMain(i)}>★ Principale</button>}
                <button type="button" onClick={() => removeImage(i)}>✕</button>
              </div>
            </div>
          ))}
          <label className="grid h-28 w-28 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-stone-300 text-center text-sm text-stone-500 hover:border-brand-500">
            {busy ? "..." : "+ Ajouter"}
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          </label>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <div className="flex flex-wrap justify-between gap-3">
        {product ? <button type="button" onClick={onDelete} className="text-sm font-medium text-red-600 hover:underline">Supprimer</button> : <span />}
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn-outline">Annuler</button>
          <button className="btn-primary" disabled={busy}>{busy ? "..." : "Enregistrer"}</button>
        </div>
      </div>
    </form>
  );
}

export default function ProductsTab({ password }: { password: string }) {
  const products = useQuery(api.products.adminList, { password });
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);

  if (editing) {
    return <Editor key={editing === "new" ? "new" : editing._id} product={editing === "new" ? undefined : editing} password={password} onClose={() => setEditing(null)} />;
  }

  const stockValue = (products ?? []).reduce((sum, p) => sum + p.stockQty * p.priceMad, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          Valeur du stock (prix de vente) : <strong>{formatMad(stockValue)}</strong>
        </p>
        <button onClick={() => setEditing("new")} className="btn-primary !py-2 text-sm">+ Nouveau produit</button>
      </div>
      {products === undefined ? (
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
      ) : (
        products.map((p) => <QuickRow key={p._id} product={p} password={password} onEdit={() => setEditing(p)} />)
      )}
    </div>
  );
}
