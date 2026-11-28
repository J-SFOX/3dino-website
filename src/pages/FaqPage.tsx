import { WhatsAppIcon } from "../components/Icons";
import { whatsappLink } from "../config";
import { FAQ } from "../content";
import { usePageTitle } from "../lib/types";

export default function FaqPage() {
  usePageTitle("Questions fréquentes");
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="mb-8 text-3xl font-extrabold text-stone-900 sm:text-4xl">Questions fréquentes</h1>
      <div className="space-y-3">
        {FAQ.map((f) => (
          <details key={f.q} className="card p-5">
            <summary className="cursor-pointer font-semibold text-stone-900">{f.q}</summary>
            <p className="mt-3 text-stone-600">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="card mt-10 p-6 text-center">
        <p className="mb-4 text-stone-700">Vous ne trouvez pas votre réponse ?</p>
        <a href={whatsappLink("Salam 3dino, j'ai une question :")} target="_blank" rel="noreferrer" className="btn-whatsapp">
          <WhatsAppIcon /> Posez-la sur WhatsApp
        </a>
      </div>
    </div>
  );
}
