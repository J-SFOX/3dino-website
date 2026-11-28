import { useMutation } from "convex/react";
import { Component, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../convex/_generated/api";
import { Logo } from "../../components/Layout";
import { usePageTitle } from "../../lib/types";
import OrdersTab from "./OrdersTab";
import ProductsTab from "./ProductsTab";

const STORAGE_KEY = "3dino-admin";

/** If the password changes while logged in, admin queries throw: log out instead of crashing. */
class AdminErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Login({ onLogin }: { onLogin: (password: string) => void }) {
  const verify = useMutation(api.admin.verify);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const ok = await verify({ password });
    setLoading(false);
    if (ok) onLogin(password);
    else setError(true);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-stone-100 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-5 p-8">
        <Logo />
        <h1 className="text-xl font-bold text-stone-900">Espace admin</h1>
        <div>
          <label className="label" htmlFor="pw">Mot de passe</label>
          <input id="pw" type="password" className="input" value={password} onChange={(e) => { setPassword(e.target.value); setError(false); }} autoFocus />
        </div>
        {error && <p className="text-sm font-medium text-red-600">Mot de passe incorrect.</p>}
        <button className="btn-primary w-full" disabled={loading || !password}>{loading ? "..." : "Se connecter"}</button>
      </form>
    </div>
  );
}

export default function AdminPage() {
  usePageTitle("Admin");
  const [password, setPassword] = useState<string | null>(() => sessionStorage.getItem(STORAGE_KEY));
  const [tab, setTab] = useState<"orders" | "products">("orders");

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
  };

  if (!password) {
    return (
      <Login
        onLogin={(pw) => {
          sessionStorage.setItem(STORAGE_KEY, pw);
          setPassword(pw);
        }}
      />
    );
  }

  const tabClass = (t: typeof tab) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${tab === t ? "bg-brand-700 text-white" : "text-stone-600 hover:bg-stone-100"}`;

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <nav className="flex gap-1">
            <button className={tabClass("orders")} onClick={() => setTab("orders")}>Commandes</button>
            <button className={tabClass("products")} onClick={() => setTab("products")}>Produits</button>
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/" target="_blank" className="text-stone-500 hover:text-stone-900">Voir le site ↗</Link>
            <button onClick={logout} className="font-medium text-stone-500 hover:text-red-600">Déconnexion</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <AdminErrorBoundary onError={logout}>
          {tab === "orders" ? <OrdersTab password={password} /> : <ProductsTab password={password} />}
        </AdminErrorBoundary>
      </main>
    </div>
  );
}
