import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/types";

export default function NotFoundPage() {
  usePageTitle("Page introuvable");
  return (
    <div className="container-page py-24 text-center">
      <p className="text-6xl font-black text-brand-700">404</p>
      <h1 className="mt-4 text-2xl font-bold text-stone-900">Cette page n'existe pas</h1>
      <Link to="/imprimantes" className="btn-primary mt-8">Voir les imprimantes</Link>
    </div>
  );
}
