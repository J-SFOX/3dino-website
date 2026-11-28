"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, getConsent, setConsent, type Consent } from "@/lib/track";
import { Link } from "@/i18n/navigation";
import type { SiteContent } from "@/lib/content";

const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
export const TRACKING_ENABLED = Boolean(GA4 || CLARITY || PIXEL);

/** Loads GA4, Clarity and the Meta pixel only after consent; shows the cookie banner until the visitor chooses. */
export function Analytics({ t }: { t: SiteContent["consent"] }) {
  const [consent, setState] = useState<Consent | null | "unknown">("unknown");

  useEffect(() => {
    setState(getConsent());
    const onChange = (e: Event) => setState((e as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  if (!TRACKING_ENABLED || consent === "unknown") return null;

  if (consent === null) {
    return (
      <div role="dialog" aria-live="polite" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-card border border-line bg-white p-4 shadow-soft md:bottom-5 md:p-5">
        <p className="text-sm text-ink-soft">
          {t.text}{" "}
          <Link href="/confidentialite" className="font-semibold text-cyan-600 underline">{t.more}</Link>
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => setConsent("granted")} className="min-h-11 flex-1 rounded-full bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-soft">{t.accept}</button>
          <button type="button" onClick={() => setConsent("denied")} className="min-h-11 flex-1 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-paper">{t.decline}</button>
        </div>
      </div>
    );
  }

  if (consent !== "granted") return null;

  return (
    <>
      {GA4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA4}');`}
          </Script>
        </>
      )}
      {CLARITY && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}
        </Script>
      )}
      {PIXEL && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
