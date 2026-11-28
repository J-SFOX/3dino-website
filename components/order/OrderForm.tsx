"use client";
import { useLocale } from "next-intl";
import { useRef, useState } from "react";
import { api } from "@/convex/_generated/api";
import { convexHttp } from "@/lib/convex-browser";
import type { FunctionArgs } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { CheckIcon } from "@/components/site/Icons";
import { useRouter } from "@/i18n/navigation";
import { getAttribution } from "@/lib/attribution";
import type { SiteContent } from "@/lib/content";
import { normalizeMoroccanPhone } from "@/lib/phone";
import { track } from "@/lib/track";

type Props = {
  product: { _id: Id<"products">; fullName: string; priceMad: number; slug: string };
  t: SiteContent["orderForm"];
  source?: "product_page" | "quiz";
  quizSummary?: string;
};
type Errors = Partial<Record<"fullName" | "phone" | "city" | "address" | "form", string>>;

/** COD order form: 4 required fields, one step, no account. Redirects to the thank-you page. */
export function OrderForm({ product, t, source = "product_page", quizSummary }: Props) {
  const create = (args: FunctionArgs<typeof api.orders.create>) => convexHttp().mutation(api.orders.create, args);
  const router = useRouter();
  const locale = useLocale() as "fr" | "en";
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const item = { item_id: product.slug, item_name: product.fullName, price: product.priceMad, currency: "MAD" };

  function onFirstInteraction() {
    if (started.current) return;
    started.current = true;
    track("begin_checkout", { value: product.priceMad, currency: "MAD", items: [item] });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Errors = {};
    if (v("fullName").length < 3) next.fullName = t.errors.fullName;
    if (!normalizeMoroccanPhone(v("phone"))) next.phone = t.errors.phone;
    if (v("city").length < 2) next.city = t.errors.city;
    if (v("address").length < 4) next.address = t.errors.address;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await create({
        productId: product._id,
        fullName: v("fullName"),
        phone: v("phone"),
        city: v("city"),
        address: v("address"),
        preferredDay: v("preferredDay") || undefined,
        note: v("note") || undefined,
        source,
        quizSummary,
        locale,
        attribution: getAttribution(),
        website: v("website") || undefined,
      });
      track("purchase", { transaction_id: res.orderNumber, value: product.priceMad, currency: "MAD", items: [item], fulfillment: res.fulfillment });
      router.push({ pathname: "/merci/[order]", params: { order: res.orderNumber } });
    } catch (err) {
      const data = (err as { data?: unknown }).data;
      setErrors({ form: typeof data === "string" ? data : t.errors.generic });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} onFocus={onFirstInteraction} noValidate className="grid gap-4">
      <TextField name="fullName" label={t.fullName} placeholder={t.fullNamePh} autoComplete="name" required error={errors.fullName} />
      <TextField name="phone" label={t.phone} placeholder={t.phonePh} type="tel" inputMode="tel" autoComplete="tel" required error={errors.phone} hint={t.phoneHint} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="city" label={t.city} placeholder={t.cityPh} autoComplete="address-level2" required error={errors.city} />
        <TextField name="address" label={t.address} placeholder={t.addressPh} autoComplete="street-address" required error={errors.address} />
      </div>
      <details className="group">
        <summary className="cursor-pointer text-sm font-semibold text-cyan-600">+ {t.preferredDay} / {t.note}</summary>
        <div className="mt-3 grid gap-4">
          <TextField name="preferredDay" label={t.preferredDay} optional={t.optional} />
          <TextAreaField name="note" label={t.note} optional={t.optional} rows={3} />
        </div>
      </details>
      {/* Honeypot: hidden from people and screen readers, bots fill it. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {errors.form && <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm font-semibold text-danger">{errors.form}</p>}
      <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? t.submitting : t.submit}</Button>
      <ul className="grid gap-1.5 text-sm text-muted sm:grid-cols-3">
        {t.reassurance.map((r) => <li key={r} className="flex items-center gap-1.5"><CheckIcon className="size-4 text-stock" />{r}</li>)}
      </ul>
    </form>
  );
}
