/** Business rules shared by the site and the admin. Change them here, not in components. */
export const DEPOSIT_PERCENT = 50; // pre-order deposit, collected offline after the confirmation call
export const BRANDS = [
  { slug: "bambu-lab", name: "Bambu Lab" },
  { slug: "creality", name: "Creality" },
] as const;
export type BrandSlug = (typeof BRANDS)[number]["slug"];
