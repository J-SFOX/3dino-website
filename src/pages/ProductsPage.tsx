import { useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { ProductCard, ProductGridSkeleton } from "../components/ProductBits";
import { usePageTitle } from "../lib/types";

type Filter = "all" | "in_stock" | string; // string = brand

export default function ProductsPage() {
  usePageTitle("Imprimantes 3D");
  const products = useQuery(api.products.list);
  const [filter, setFilter] = useState<Filter>("all");

  const brands = useMemo(() => [...new Set((products ?? []).map((p) => p.brand))], [products]);
  const shown = (products ?? []).filter((p) =>
    filter === "all" ? true : filter === "in_stock" ? p.availability === "in_stock" : p.brand === filter,
  );

  const chip = (value: Filter, label: string) => (
    <button
      key={value}
      onClick={() => setFilter(value)}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        filter === value ? "bg-brand-700 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-stone-300"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-extrabold text-stone-900 sm:text-4xl">Imprimantes 3D</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        Toutes nos machines sont neuves et originales, livrées et installées chez vous. Pas sûr du modèle ?{" "}
        <Link to="/quiz" className="font-semibold text-brand-700 hover:underline">Faites le quiz</Link>.
      </p>

      <div className="my-8 flex flex-wrap gap-2">
        {chip("all", "Toutes")}
        {chip("in_stock", "En stock")}
        {brands.map((b) => chip(b, b))}
      </div>

      {products === undefined ? (
        <ProductGridSkeleton count={6} />
      ) : shown.length === 0 ? (
        <p className="card p-8 text-center text-stone-600">Aucune imprimante dans cette catégorie pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
