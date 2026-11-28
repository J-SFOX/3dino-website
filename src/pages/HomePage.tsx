import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { CashIcon, ChatIcon, CheckIcon, SparkIcon, TruckIcon, WhatsAppIcon, WrenchIcon } from "../components/Icons";
import { ProductCard, ProductGridSkeleton } from "../components/ProductBits";
import { whatsappLink } from "../config";
import { FAQ, HOW_IT_WORKS, USE_CASES, WHY_3DINO } from "../content";
import { track } from "../lib/tracking";
import { usePageTitle } from "../lib/types";

const WHY_ICONS = { truck: TruckIcon, wrench: WrenchIcon, cash: CashIcon, chat: ChatIcon };

export default function HomePage() {
  usePageTitle(undefined);
  const products = useQuery(api.products.list);
  const featured = products
    ? [...products].sort((a, b) => Number(b.availability === "in_stock") - Number(a.availability === "in_stock")).slice(0, 3)
    : undefined;

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-stone-50">
        <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-800 shadow-sm">
              <SparkIcon className="h-4 w-4" /> Le spécialiste de l'impression 3D au Maroc
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-5xl">
              Votre imprimante 3D, <span className="text-brand-700">livrée, installée et expliquée.</span>
            </h1>
            <p className="max-w-xl text-lg text-stone-600">
              Bambu Lab et Creality, neuves et originales. On vous aide à choisir, on installe chez vous,
              on lance la première impression avec vous. Et vous payez à la livraison.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/imprimantes" className="btn-primary">Voir les imprimantes</Link>
              <Link to="/quiz" className="btn-outline">Quelle imprimante pour moi ? (1 min)</Link>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-700">
              {["Paiement à la livraison", "Installation incluse", "Support WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-brand-600" /> {t}
                </li>
              ))}
            </ul>
          </div>
          {/* Hero visual: replace with a real photo/video of a 3dino delivery */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-900 shadow-xl">
            <div className="absolute inset-0 grid place-items-center p-8 text-center text-white">
              <div className="space-y-3">
                <p className="text-6xl font-black tracking-tight">3dino</p>
                <p className="text-brand-100">Photo ou vidéo d'une vraie installation ici</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why 3dino */}
      <section className="container-page py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-stone-900">Pourquoi acheter chez 3dino ?</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_3DINO.map((w) => {
            const Icon = WHY_ICONS[w.icon];
            return (
              <div key={w.title} className="card p-6">
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon />
                </div>
                <h3 className="mb-2 font-bold text-stone-900">{w.title}</h3>
                <p className="text-sm text-stone-600">{w.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-page py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold text-stone-900">Nos imprimantes</h2>
          <Link to="/imprimantes" className="text-sm font-semibold text-brand-700 hover:underline">Tout voir →</Link>
        </div>
        {featured ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <ProductGridSkeleton />
        )}
      </section>

      {/* How it works */}
      <section className="mt-16 bg-white py-16">
        <div className="container-page">
          <h2 className="mb-10 text-center text-3xl font-bold text-stone-900">Comment ça marche ?</h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((s) => (
              <li key={s.step} className="relative rounded-2xl bg-stone-50 p-6">
                <span className="mb-4 grid h-10 w-10 place-items-center rounded-full bg-brand-700 font-bold text-white">{s.step}</span>
                <h3 className="mb-1 font-bold text-stone-900">{s.title}</h3>
                <p className="text-sm text-stone-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Use cases */}
      <section className="container-page py-16">
        <h2 className="mb-3 text-center text-3xl font-bold text-stone-900">Qu'allez-vous créer ?</h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-stone-600">
          Arrêtez de payer chaque impression ailleurs : avec votre propre machine, vous ne payez plus que le filament.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((u) => (
            <div key={u.title} className="card p-6">
              <h3 className="mb-2 font-bold text-stone-900">{u.title}</h3>
              <p className="text-sm text-stone-600">{u.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Social proof placeholder */}
      <section className="container-page py-8">
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h2 className="mb-2 text-2xl font-bold text-stone-900">Ils ont choisi 3dino</h2>
          <p className="text-stone-500">Vidéos de livraisons et avis clients à ajouter ici.</p>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="container-page py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-stone-900">Questions fréquentes</h2>
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ.slice(0, 4).map((f) => (
            <details key={f.q} className="card group p-5">
              <summary className="cursor-pointer list-none font-semibold text-stone-900 marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span className="text-brand-700 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-stone-600">{f.a}</p>
            </details>
          ))}
          <p className="pt-2 text-center">
            <Link to="/faq" className="text-sm font-semibold text-brand-700 hover:underline">Toutes les questions →</Link>
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page">
        <div className="rounded-3xl bg-brand-800 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="mb-3 text-3xl font-bold">Vous hésitez entre deux modèles ?</h2>
          <p className="mx-auto mb-7 max-w-xl text-brand-100">
            Dites-nous ce que vous voulez imprimer, on vous conseille la bonne machine. Gratuitement, sans engagement.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={whatsappLink("Salam 3dino, j'hésite entre plusieurs imprimantes. Vous pouvez me conseiller ?")}
              onClick={() => track("Contact", { content_name: "home_final_cta" })}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp"
            >
              <WhatsAppIcon /> Demander conseil sur WhatsApp
            </a>
            <Link to="/quiz" className="btn bg-white text-brand-800 hover:bg-brand-50">Faire le quiz</Link>
          </div>
        </div>
      </section>
    </>
  );
}
