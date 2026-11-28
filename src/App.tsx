import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import { trackPageView } from "./lib/tracking";
import AdminPage from "./pages/admin/AdminPage";
import AboutPage from "./pages/AboutPage";
import FaqPage from "./pages/FaqPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import PolicyPage from "./pages/PolicyPage";
import ProductPage from "./pages/ProductPage";
import ProductsPage from "./pages/ProductsPage";
import QuizPage from "./pages/QuizPage";
import ThankYouPage from "./pages/ThankYouPage";

export default function App() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    if (!pathname.startsWith("/admin")) trackPageView(pathname);
  }, [pathname, hash]);

  return (
    <Routes>
      <Route path="/admin" element={<AdminPage />} />
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="imprimantes" element={<ProductsPage />} />
        <Route path="imprimantes/:slug" element={<ProductPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="merci/:orderNumber" element={<ThankYouPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="a-propos" element={<AboutPage />} />
        <Route path="livraison-garantie" element={<PolicyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
