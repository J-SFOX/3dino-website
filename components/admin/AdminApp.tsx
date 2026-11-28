"use client";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { AdminTokenContext, errorMessage } from "./useAdmin";
import { OrdersTab } from "./OrdersTab";
import { LeadsTab } from "./LeadsTab";
import { ProductsTab } from "./ProductsTab";
import { ReviewsTab } from "./ReviewsTab";
import { BlogTab } from "./BlogTab";
import { SettingsTab } from "./SettingsTab";

const TOKEN_KEY = "3dino_admin_token";
const TABS = [
  ["orders", "Commandes"],
  ["leads", "Demandes"],
  ["products", "Produits"],
  ["reviews", "Avis"],
  ["blog", "Blog"],
  ["settings", "Réglages"],
] as const;
type Tab = (typeof TABS)[number][0];

function SignIn({ onToken }: { onToken: (t: string) => void }) {
  const signIn = useMutation(api.adminAuth.signIn);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form
        className="card w-full max-w-sm p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const res = await signIn({ username, password });
            if (res.ok) onToken(res.token);
            else setError(res.error);
          } catch (err) {
            setError(errorMessage(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Logo />
        <h1 className="text-h3 mt-6">Espace équipe</h1>
        <div className="mt-6 grid gap-4">
          <TextField label="Identifiant" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          <TextField label="Mot de passe" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required error={error || undefined} />
          <Button type="submit" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</Button>
        </div>
      </form>
    </main>
  );
}

export function AdminApp() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("orders");
  const signOut = useMutation(api.adminAuth.signOut);

  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_KEY));
    const saved = new URLSearchParams(location.hash.slice(1)).get("tab") as Tab | null;
    if (saved && TABS.some(([k]) => k === saved)) setTab(saved);
    setReady(true);
  }, []);

  const me = useQuery(api.adminAuth.me, token ? { token } : "skip");

  // Expired or revoked session → back to the login screen.
  useEffect(() => {
    if (token && me === null) {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }, [token, me]);

  if (!process.env.NEXT_PUBLIC_CONVEX_URL) return <p className="p-8">NEXT_PUBLIC_CONVEX_URL manquant dans .env.local</p>;
  if (!ready) return null;
  if (!token) {
    return (
      <SignIn
        onToken={(t) => {
          localStorage.setItem(TOKEN_KEY, t);
          setToken(t);
        }}
      />
    );
  }
  if (!me) return <p className="p-8 text-muted">Chargement…</p>;

  return (
    <AdminTokenContext.Provider value={token}>
      <div className="min-h-dvh">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <Logo />
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-muted sm:inline">{me.displayName}</span>
              <a href="/" target="_blank" className="font-semibold text-cyan-600">Voir le site ↗</a>
              <button
                className="rounded-full px-3 py-2 font-semibold text-ink-soft hover:bg-paper"
                onClick={async () => {
                  await signOut({ token });
                  localStorage.removeItem(TOKEN_KEY);
                  setToken(null);
                }}
              >
                Déconnexion
              </button>
            </div>
          </div>
          <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4" aria-label="Sections admin">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setTab(key);
                  history.replaceState(null, "", `#tab=${key}`);
                }}
                aria-current={tab === key ? "page" : undefined}
                className={cn("min-h-11 border-b-2 px-4 text-sm font-semibold whitespace-nowrap", tab === key ? "border-filament-600 text-ink" : "border-transparent text-muted hover:text-ink")}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6">
          {tab === "orders" && <OrdersTab />}
          {tab === "leads" && <LeadsTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "reviews" && <ReviewsTab />}
          {tab === "blog" && <BlogTab />}
          {tab === "settings" && <SettingsTab />}
        </main>
      </div>
    </AdminTokenContext.Provider>
  );
}
