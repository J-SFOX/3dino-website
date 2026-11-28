import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/types";

export default function AboutPage() {
  usePageTitle("Pourquoi 3dino");
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="mb-6 text-3xl font-extrabold text-stone-900 sm:text-4xl">Une imprimante 3D dans chaque maison</h1>
      <div className="space-y-5 text-lg text-stone-700">
        <p>
          3dino est née d'une idée simple : l'impression 3D permet à chacun de fabriquer ce dont il a besoin.
          Mais au Maroc, acheter une imprimante reste compliqué : quel modèle choisir, à qui faire confiance,
          qui aide quand ça ne marche pas ?
        </p>
        <p>
          On ne vend pas juste une machine. On vous accompagne de A à Z : le conseil avant l'achat, la livraison,
          l'installation chez vous, la première impression ensemble, puis le support quand vous en avez besoin.
        </p>
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-5 text-base text-stone-500">
          À compléter : l'équipe (photos), votre histoire, les premiers clients (étudiants, professeurs, créateurs),
          des vidéos de livraisons.
        </p>
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link to="/imprimantes" className="btn-primary">Voir les imprimantes</Link>
        <Link to="/quiz" className="btn-outline">Trouver mon imprimante</Link>
      </div>
    </div>
  );
}
