import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { CheckIcon, WhatsAppIcon } from "../components/Icons";
import OrderForm from "../components/OrderForm";
import { AvailabilityBadge, Price, ProductImage } from "../components/ProductBits";
import { BRAND, formatMad, whatsappLink } from "../config";
import { FAQ } from "../content";
import { track } from "../lib/tracking";
import { fullProductName, usePageTitle } from "../lib/types";
import NotFoundPage from "./NotFoundPage";

const INCLUDED = [
  "Machine neuve et originale",
  "Livraison et installation chez vous",
  "Première impression ensemble",
  "Support WhatsApp après l'achat",
  "Garantie constructeur",
];

export default function ProductPage() {
  const { slug = "" } = useParams();
  const product = useQuery(api.products.getBySlug, { slug });
  const [activeImage, setActiveImage] = useState(0);
  usePageTitle(product ? fullProductName(product) : undefined);

  useEffect(() => {
    if (product) {
      track("ViewContent", { content_name: fullProductName(product), content_ids: product.slug, value: product.priceMad });
    }
    // Track once per product, not on every live update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?._id]);

  if (product === undefined) {
    return <div className="container-page py-12"><div className="card h-[32rem] animate-pulse bg-stone-100" /></div>;
  }
  if (product === null) return <NotFoundPage />;

  const name = fullProductName(product);
  const waMessage = `Salam 3dino, je suis intéressé(e) par la ${name} (${formatMad(product.priceMad)}). J'ai une question :`;
  const onWhatsApp = () => track("Contact", { content_name: name, content_ids: product.slug });

  return (
    <div className="container-page py-8 pb-28 md:pb-12">
      <nav className="mb-6 text-sm text-stone-500">
        <Link to="/imprimantes" className="hover:text-stone-900">Imprimantes</Link> / <span className="text-stone-800">{name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3 lg:sticky lg:top-32 lg:self-start">
          <div className="card aspect-square overflow-hidden p-6">
            {product.imageUrls.length > 0 ? (
              <img src={product.imageUrls[activeImage] ?? product.imageUrls[0]} alt={name} className="h-full w-full object-contain" />
            ) : (
              <ProductImage product={product} />
            )}
          </div>
          {product.imageUrls.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.imageUrls.map((url, i) => (
                <button
                  key={url}
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 ${i === activeImage ? "border-brand-600" : "border-stone-200"}`}
                >
                  <img src={url} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
          {product.videoUrl && (
            <a href={product.videoUrl} target="_blank" rel="noreferrer" className="btn-outline w-full">
              ▶ Voir la machine en action
            </a>
          )}
        </div>

        {/* Info + order */}
        <div className="space-y-6">
          <div className="space-y-3">
            <AvailabilityBadge availability={product.availability} />
            <p className="text-sm font-medium uppercase tracking-wide text-stone-500">{product.brand}</p>
            <h1 className="text-3xl font-extrabold text-stone-900 sm:text-4xl">
              {product.name} <span className="font-semibold text-stone-500">{product.version}</span>
            </h1>
            <Price product={product} size="lg" />
            <p className="text-stone-700">{product.shortDescription}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#commander" className="btn-primary flex-1">Commander, paiement à la livraison</a>
            <a href={whatsappLink(waMessage)} onClick={onWhatsApp} target="_blank" rel="noreferrer" className="btn-whatsapp flex-1">
              <WhatsAppIcon /> Conseil sur WhatsApp
            </a>
          </div>

          <div className="card p-5">
            <h2 className="mb-3 font-bold text-stone-900">Inclus avec 3dino</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-stone-700">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-stone-500">
              {product.availability === "in_stock"
                ? `En stock à ${BRAND.city} : livraison en ${BRAND.deliveryInStock}.`
                : `Sur commande : livraison en ${BRAND.deliveryPreorder}, acompte de ${BRAND.depositPercent}% après confirmation.`}
            </p>
          </div>

          <OrderForm product={product} />
        </div>
      </div>

      {/* Details */}
      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl font-bold text-stone-900">Description</h2>
          <p className="whitespace-pre-line text-stone-700">{product.description}</p>
          {product.highlights.length > 0 && (
            <ul className="mt-5 space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-stone-700">
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" /> {h}
                </li>
              ))}
            </ul>
          )}
        </section>
        {product.specs.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-stone-900">Caractéristiques</h2>
            <dl className="card divide-y divide-stone-100">
              {product.specs.map((s) => (
                <div key={s.label} className="grid grid-cols-2 gap-4 px-5 py-3 text-sm">
                  <dt className="text-stone-500">{s.label}</dt>
                  <dd className="font-medium text-stone-900">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <section className="mt-16 max-w-3xl">
        <h2 className="mb-4 text-2xl font-bold text-stone-900">Questions fréquentes</h2>
        <div className="space-y-3">
          {FAQ.slice(0, 5).map((f) => (
            <details key={f.q} className="card p-5">
              <summary className="cursor-pointer font-semibold text-stone-900">{f.q}</summary>
              <p className="mt-3 text-stone-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-stone-200 bg-white p-3 md:hidden">
        <a href="#commander" className="btn-primary flex-1 !px-3 text-sm">Commander · {formatMad(product.priceMad)}</a>
        <a href={whatsappLink(waMessage)} onClick={onWhatsApp} target="_blank" rel="noreferrer" className="btn-whatsapp !px-4" aria-label="WhatsApp">
          <WhatsAppIcon />
        </a>
      </div>
    </div>
  );
}
