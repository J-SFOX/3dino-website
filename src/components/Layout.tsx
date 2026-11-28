import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { BRAND, whatsappLink } from "../config";
import { track } from "../lib/tracking";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "./Icons";

const NAV = [
  { to: "/imprimantes", label: "Imprimantes" },
  { to: "/quiz", label: "Quelle imprimante ?" },
  { to: "/a-propos", label: "Pourquoi 3dino" },
  { to: "/faq", label: "FAQ" },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-stone-900">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-sm font-bold text-white">3d</span>
      <span>
        3<span className="text-brand-700">dino</span>
      </span>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${isActive ? "text-brand-700" : "text-stone-600 hover:text-stone-900"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="bg-brand-800 py-1.5 text-center text-xs font-medium text-brand-50 sm:text-sm">
        Paiement à la livraison · Installation chez vous · Support WhatsApp
      </div>
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <a
          href={whatsappLink("Salam 3dino, j'ai une question sur les imprimantes 3D.")}
          onClick={() => track("Contact", { content_name: "header" })}
          target="_blank"
          rel="noreferrer"
          className="btn-whatsapp hidden !px-4 !py-2 text-sm md:inline-flex"
        >
          <WhatsAppIcon /> WhatsApp
        </a>
        <button
          className="rounded-lg p-2 text-stone-700 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-stone-200 bg-white md:hidden">
          <div className="container-page flex flex-col py-2">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="border-b border-stone-100 py-3 text-base font-medium text-stone-800 last:border-0"
              >
                {n.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-stone-600">{BRAND.tagline}</p>
          <p className="text-sm text-stone-600">Basés à {BRAND.city}, livraison partout au Maroc.</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-stone-900">Boutique</h3>
          <ul className="space-y-2 text-sm text-stone-600">
            <li><Link to="/imprimantes" className="hover:text-stone-900">Toutes les imprimantes</Link></li>
            <li><Link to="/quiz" className="hover:text-stone-900">Trouver mon imprimante</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-stone-900">Infos</h3>
          <ul className="space-y-2 text-sm text-stone-600">
            <li><Link to="/a-propos" className="hover:text-stone-900">Pourquoi 3dino</Link></li>
            <li><Link to="/livraison-garantie" className="hover:text-stone-900">Livraison & garantie</Link></li>
            <li><Link to="/faq" className="hover:text-stone-900">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-stone-900">Contact</h3>
          <ul className="space-y-2 text-sm text-stone-600">
            <li>
              <a href={whatsappLink("Salam 3dino !")} target="_blank" rel="noreferrer" className="hover:text-stone-900">
                WhatsApp
              </a>
            </li>
            <li><a href={BRAND.instagram} target="_blank" rel="noreferrer" className="hover:text-stone-900">Instagram</a></li>
            <li><a href={BRAND.tiktok} target="_blank" rel="noreferrer" className="hover:text-stone-900">TikTok</a></li>
            <li><a href={`mailto:${BRAND.email}`} className="hover:text-stone-900">{BRAND.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-100 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} 3dino. Tous droits réservés.
      </div>
    </footer>
  );
}

function FloatingWhatsApp() {
  return (
    <a
      href={whatsappLink("Salam 3dino, j'ai besoin d'un conseil pour choisir une imprimante 3D.")}
      onClick={() => track("Contact", { content_name: "floating_button" })}
      target="_blank"
      rel="noreferrer"
      aria-label="Nous écrire sur WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 transition hover:scale-105 max-md:bottom-24"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
