"use client";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useAdminToken } from "./useAdmin";

export type UploadedImage = { id: Id<"_storage">; url: string | null };

/**
 * Upload / remove / reorder images stored in Convex. The first image is the main one (cards, Open Graph).
 * Tip shown to the team: square photos, at least 1200 px, on a clean background.
 */
export function ImageUploader({ images, onChange, max = 8, label = "Photos" }: { images: UploadedImage[]; onChange: (imgs: UploadedImage[]) => void; max?: number; label?: string }) {
  const token = useAdminToken();
  const generateUploadUrl = useMutation(api.admin.generateUploadUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const added: UploadedImage[] = [];
      for (const file of Array.from(files).slice(0, max - images.length)) {
        if (!file.type.startsWith("image/")) continue;
        if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name} dépasse 8 Mo.`);
        const url = await generateUploadUrl({ token });
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
        if (!res.ok) throw new Error("Échec de l'envoi.");
        const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
        added.push({ id: storageId, url: URL.createObjectURL(file) });
      }
      onChange([...images, ...added]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="label">{label} <span className="font-normal text-muted">(la 1re = image principale)</span></p>
      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <div key={img.id} className="relative size-24 overflow-hidden rounded-xl border border-line bg-paper">
            {img.url && <img src={img.url} alt="" className="size-full object-cover" />}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/70 text-xs text-white">
              <button type="button" className="px-2 py-1 disabled:opacity-30" disabled={i === 0} onClick={() => { const n = [...images]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }} aria-label="Déplacer à gauche">◀</button>
              <button type="button" className="px-2 py-1" onClick={() => onChange(images.filter((x) => x.id !== img.id))} aria-label="Retirer">✕</button>
            </div>
          </div>
        ))}
        {images.length < max && (
          <label className="grid size-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line-strong text-center text-xs font-semibold text-muted hover:border-cyan-600">
            {busy ? "Envoi…" : "+ Ajouter"}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} disabled={busy} />
          </label>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
    </div>
  );
}
