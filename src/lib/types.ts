import type { FunctionReturnType } from "convex/server";
import { useEffect } from "react";
import type { api } from "../../convex/_generated/api";

export type Product = FunctionReturnType<typeof api.products.list>[number];
export type Availability = Product["availability"];

export function fullProductName(p: Pick<Product, "brand" | "name" | "version">) {
  return `${p.brand} ${p.name} ${p.version}`.trim();
}

export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    document.title = title ? `${title} | 3dino` : "3dino | Imprimantes 3D au Maroc";
  }, [title]);
}

/** Reads a ConvexError message (thrown with a string) or falls back to a generic one. */
export function errorMessage(err: unknown) {
  const data = (err as { data?: unknown })?.data;
  if (typeof data === "string") return data;
  return "Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp.";
}
