"use client";
import { useLocale } from "next-intl";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { convexHttp } from "@/lib/convex-browser";
import type { FunctionArgs } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { getAttribution } from "@/lib/attribution";
import type { SiteContent } from "@/lib/content";
import { normalizeMoroccanPhone } from "@/lib/phone";
import { track } from "@/lib/track";

type LeadType = "quote" | "contact" | "email_order";
type Props = {
  type: LeadType;
  t: SiteContent["leadForm"];
  products?: { _id: Id<"products">; fullName: string }[];
  defaultProductId?: Id<"products">;
  segment?: "beginner" | "maker" | "pro";
};

/** One form for B2B quotes, contact messages and "order by email". Saved as a lead in /admin > Demandes. */
export function LeadForm({ type, t, products = [], defaultProductId, segment }: Props) {
  const create = (args: FunctionArgs<typeof api.leads.create>) => convexHttp().mutation(api.leads.create, args);
  const locale = useLocale() as "fr" | "en";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const isQuote = type === "quote";
  const withProduct = type !== "contact" && products.length > 0;

  if (done) {
    return (
      <div role="status" className="rounded-card bg-stock-50 p-6">
        <p className="text-lg font-bold text-stock">{t.successTitle}</p>
        <p className="mt-1 text-ink-soft">{isQuote ? t.successQuote : t.successContact}</p>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const phoneOk = !!normalizeMoroccanPhone(v("phone"));
    const emailOk = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v("email"));
    if (!phoneOk && !emailOk) return setError(t.errorContact);
    setBusy(true);
    setError("");
    try {
      await create({
        type,
        name: v("name"),
        phone: phoneOk ? v("phone") : undefined,
        email: emailOk ? v("email") : undefined,
        company: v("company") || undefined,
        city: v("city") || undefined,
        segment,
        productId: (v("productId") || undefined) as Id<"products"> | undefined,
        quantity: v("quantity") ? Number(v("quantity")) : undefined,
        message: v("message"),
        locale,
        attribution: getAttribution(),
        website: v("website") || undefined,
      });
      track("generate_lead", { lead_type: type, segment });
      setDone(true);
    } catch (err) {
      const data = (err as { data?: unknown }).data;
      setError(typeof data === "string" ? data : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label={t.name} autoComplete="name" required minLength={2} />
        {isQuote && <TextField name="company" label={t.company} autoComplete="organization" />}
        <TextField name="phone" label={t.phone} type="tel" inputMode="tel" autoComplete="tel" />
        <TextField name="email" label={t.email} type="email" autoComplete="email" />
        {type !== "contact" && <TextField name="city" label={t.city} autoComplete="address-level2" />}
        {isQuote && <TextField name="quantity" label={t.quantity} inputMode="numeric" />}
      </div>
      <p className="-mt-2 text-sm text-muted">{t.contactHint}</p>
      {withProduct && (
        <SelectField name="productId" label={t.product} defaultValue={defaultProductId ?? ""}>
          <option value="">{t.anyProduct}</option>
          {products.map((p) => <option key={p._id} value={p._id}>{p.fullName}</option>)}
        </SelectField>
      )}
      <TextAreaField name="message" label={t.message} placeholder={isQuote ? t.messagePhQuote : type === "email_order" ? t.messagePhEmailOrder : t.messagePhContact} rows={4} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {error && <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm font-semibold text-danger">{error}</p>}
      <Button type="submit" disabled={busy} size="lg" className="w-full sm:w-auto">
        {busy ? t.sending : isQuote ? t.submitQuote : type === "email_order" ? t.submitEmailOrder : t.submitContact}
      </Button>
    </form>
  );
}
