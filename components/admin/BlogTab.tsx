"use client";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { errorMessage, useAdminToken } from "./useAdmin";
import { ImageUploader, type UploadedImage } from "./ImageUploader";
import { Empty, Loading, Pill, SmallBtn } from "./ui";

type Post = Doc<"blogPosts"> & { coverUrl: string | null; categorySlug?: string; tagSlugs: string[] };
type Status = Doc<"blogPosts">["status"];

const STATUS: Record<Status, [string, "neutral" | "order" | "stock" | "info"]> = {
  draft: ["Brouillon", "neutral"],
  scheduled: ["Programmé", "order"],
  published: ["Publié", "stock"],
  archived: ["Archivé", "info"],
};

/** "Comment choisir sa 1re imprimante" → "comment-choisir-sa-1re-imprimante" */
function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
const toLocalInput = (ms: number) => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function PostEditor({ post, categories, onClose }: { post?: Post; categories: Doc<"blogCategories">[]; onClose: () => void }) {
  const token = useAdminToken();
  const save = useMutation(api.blog.adminSave);
  const remove = useMutation(api.blog.adminDelete);
  const p = post;
  const [f, setF] = useState({
    locale: p?.locale ?? "fr", title: p?.title ?? "", slug: p?.slug ?? "", excerpt: p?.excerpt ?? "", content: p?.content ?? "",
    categorySlug: p?.categorySlug ?? categories[0]?.slug ?? "", tags: p?.tagSlugs.join(", ") ?? "", coverImageAlt: p?.coverImageAlt ?? "",
    seoTitle: p?.seoTitle ?? "", seoDescription: p?.seoDescription ?? "", canonicalUrl: p?.canonicalUrl ?? "",
    status: p?.status ?? "draft", publishAt: toLocalInput(p?.publishAt ?? Date.now()), translationKey: p?.translationKey ?? "", author: p?.author ?? "3dino",
  });
  const [cover, setCover] = useState<UploadedImage[]>(p?.coverImageId ? [{ id: p.coverImageId, url: p.coverUrl }] : []);
  const [slugTouched, setSlugTouched] = useState(Boolean(p));
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function submit(status?: Status) {
    setError("");
    try {
      await save({
        token,
        id: p?._id,
        post: {
          locale: f.locale as "fr" | "en", slug: f.slug, title: f.title, excerpt: f.excerpt, content: f.content,
          categorySlug: f.categorySlug || undefined, tagSlugs: f.tags.split(",").map((t) => slugify(t)).filter(Boolean),
          translationKey: f.translationKey || undefined, coverImageId: cover[0]?.id, coverImageAlt: f.coverImageAlt || undefined,
          seoTitle: f.seoTitle || undefined, seoDescription: f.seoDescription || undefined, canonicalUrl: f.canonicalUrl || undefined,
          status: (status ?? f.status) as Status, publishAt: new Date(f.publishAt).getTime(), source: p?.source ?? "manual", sourceRef: p?.sourceRef, author: f.author,
        },
      });
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="card space-y-5 p-5 md:p-8">
      <div className="flex items-center justify-between"><h2 className="text-h3">{p ? "Modifier l'article" : "Nouvel article"}</h2><SmallBtn onClick={onClose}>Fermer</SmallBtn></div>
      {p?.source === "automation" && <p className="rounded-xl bg-cyan-50 p-3 text-sm text-cyan-700">Article créé automatiquement ({p.sourceRef}). Vous pouvez le relire et le modifier.</p>}
      <div className="grid gap-4 md:grid-cols-4">
        <SelectField label="Langue" value={f.locale} onChange={set("locale")}><option value="fr">Français</option><option value="en">English</option></SelectField>
        <SelectField label="Catégorie" value={f.categorySlug} onChange={set("categorySlug")}><option value="">(aucune)</option>{categories.map((c) => <option key={c._id} value={c.slug}>{c.i18n.fr.name}</option>)}</SelectField>
        <SelectField label="Statut" value={f.status} onChange={set("status")}>{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</SelectField>
        <TextField label="Date de publication" type="datetime-local" value={f.publishAt} onChange={set("publishAt")} hint="Programmé : en ligne automatiquement à cette date" />
      </div>
      <TextField label="Titre (H1)" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value, slug: slugTouched ? f.slug : slugify(e.target.value) })} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Slug (URL)" value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: e.target.value }); }} hint={`/${f.locale === "en" ? "en/" : ""}blog/${f.slug || "…"}`} />
        <TextField label="Tags (séparés par des virgules)" value={f.tags} onChange={set("tags")} placeholder="debutant, bambu-lab, pla" />
      </div>
      <TextAreaField label="Résumé (cartes + meta par défaut)" value={f.excerpt} onChange={set("excerpt")} rows={2} hint={`${f.excerpt.length}/160`} />
      <TextAreaField label="Contenu (Markdown : ## Titre, **gras**, - liste, [lien](/imprimantes-3d))" value={f.content} onChange={set("content")} rows={18} className="font-mono" />
      <ImageUploader images={cover} onChange={(imgs) => setCover(imgs.slice(-1))} max={1} label="Image de couverture (1200×675 conseillé)" />
      <TextField label="Texte alternatif de l'image" value={f.coverImageAlt} onChange={set("coverImageAlt")} />
      <details className="rounded-xl bg-paper p-4">
        <summary className="cursor-pointer font-semibold">SEO et traduction</summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextField label="Titre SEO (≤ 60)" value={f.seoTitle} onChange={set("seoTitle")} hint={`${f.seoTitle.length}/60`} />
          <TextField label="Meta description (≤ 155)" value={f.seoDescription} onChange={set("seoDescription")} hint={`${f.seoDescription.length}/155`} />
          <TextField label="URL canonique (si repris d'ailleurs)" value={f.canonicalUrl} onChange={set("canonicalUrl")} />
          <TextField label="Clé de traduction" value={f.translationKey} onChange={set("translationKey")} hint="Même clé pour la version FR et EN d'un article" />
          <TextField label="Auteur" value={f.author} onChange={set("author")} />
        </div>
      </details>
      {error && <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm font-semibold text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => submit()}>Enregistrer</Button>
        {f.status !== "published" && <Button variant="secondary" onClick={() => submit("published")}>Publier maintenant</Button>}
        {p && <Button variant="ghost" onClick={async () => { if (confirm("Supprimer cet article ?")) { await remove({ token, id: p._id }); onClose(); } }}>Supprimer</Button>}
      </div>
    </div>
  );
}

export function BlogTab() {
  const token = useAdminToken();
  const data = useQuery(api.blog.adminList, { token });
  const [editing, setEditing] = useState<Id<"blogPosts"> | "new" | null>(null);
  const [lang, setLang] = useState<"all" | "fr" | "en">("all");
  if (data === undefined) return <Loading />;
  if (editing) return <PostEditor key={editing} post={editing === "new" ? undefined : data.posts.find((p) => p._id === editing)} categories={data.categories} onClose={() => setEditing(null)} />;
  const posts = data.posts.filter((p) => lang === "all" || p.locale === lang);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{(["all", "fr", "en"] as const).map((l) => <Pill key={l} active={lang === l} onClick={() => setLang(l)}>{l === "all" ? "Tous" : l.toUpperCase()}</Pill>)}</div>
        <Button onClick={() => setEditing("new")}>+ Nouvel article</Button>
      </div>
      {posts.length === 0 ? <Empty>Aucun article. Les articles automatiques apparaîtront aussi ici.</Empty> : (
        <div className="overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-paper text-muted"><tr><th className="p-3">Titre</th><th className="p-3">Langue</th><th className="p-3">Statut</th><th className="p-3">Date</th><th className="p-3">Source</th><th className="p-3" /></tr></thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id} className="border-t border-line">
                  <td className="p-3"><p className="font-semibold">{p.title}</p><p className="text-muted">/{p.slug}</p></td>
                  <td className="p-3">{p.locale.toUpperCase()}</td>
                  <td className="p-3"><Badge tone={STATUS[p.status][1]}>{STATUS[p.status][0]}</Badge></td>
                  <td className="p-3">{new Date(p.publishAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td className="p-3">{p.source === "automation" ? "Auto" : p.source === "import" ? "Import" : "Manuel"}</td>
                  <td className="p-3 text-right"><SmallBtn onClick={() => setEditing(p._id)}>Modifier</SmallBtn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
