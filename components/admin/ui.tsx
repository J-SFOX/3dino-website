"use client";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small admin-only building blocks. */
export function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}

export function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className={cn("min-h-10 rounded-full px-4 text-sm font-semibold", active ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:ring-line-strong")}>
      {children}
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="card p-10 text-center text-muted">{children}</p>;
}

export function Loading() {
  return <div className="h-48 animate-pulse rounded-card bg-line/60" />;
}

export function SmallBtn({ className, ...rest }: React.ComponentProps<"button">) {
  return <button className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line-strong bg-white px-4 text-sm font-semibold hover:bg-paper disabled:opacity-50", className)} {...rest} />;
}

export function waLinkTo(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** Saves a text download in the browser (CSV export). */
export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + text], { type: mime }); // BOM so Excel opens accents correctly
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
