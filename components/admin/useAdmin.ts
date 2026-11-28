"use client";
import { createContext, useContext } from "react";

/** The signed-in admin's session token, passed to every admin Convex function. */
export const AdminTokenContext = createContext<string>("");
export const useAdminToken = () => useContext(AdminTokenContext);

/** Convex errors carry the French message in `data`; fall back to the JS message. */
export function errorMessage(e: unknown) {
  if (e && typeof e === "object" && "data" in e && typeof (e as { data: unknown }).data === "string") return (e as { data: string }).data;
  return e instanceof Error ? e.message.replace(/^.*Uncaught ConvexError: /, "").split("\n")[0] : "Erreur inconnue";
}
