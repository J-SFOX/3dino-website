/** Business settings used across the site. Change them here, not inside components. */
export const BRAND = {
  name: "3dino",
  tagline: "Votre imprimante 3D, livrée, installée et expliquée.",
  city: "Casablanca",
  deliveryInStock: "24–48h",
  deliveryPreorder: "7–14 jours",
  depositPercent: 50,
  instagram: "https://instagram.com/3dino.ma", // to confirm once the handle is secured
  tiktok: "https://tiktok.com/@3dino.ma", // to confirm
  email: "contact@3dino.ma", // to confirm
};

/** International format without "+" or spaces, e.g. 212612345678. */
export const WHATSAPP_NUMBER: string = import.meta.env.VITE_WHATSAPP_NUMBER ?? "";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatMad(amount: number) {
  return `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(amount)} DH`;
}
