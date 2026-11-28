import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

/** Default share image (WhatsApp, Facebook, LinkedIn) for every page without its own photo. */
export const alt = "3dino : imprimantes 3D au Maroc";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = getContent(locale);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#131c27", color: "#fff", padding: 80 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 56, fontWeight: 800 }}>
          3dino<span style={{ color: "#e8590c" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, maxWidth: 980 }}>{c.home.h1}</div>
          <div style={{ fontSize: 30, color: "rgba(255,255,255,0.75)" }}>{c.announcement}</div>
        </div>
        <div style={{ display: "flex", height: 12, width: 240, borderRadius: 6, overflow: "hidden" }}>
          <div style={{ flex: 1, background: "#00a3e0" }} />
          <div style={{ flex: 1, background: "#e5007e" }} />
          <div style={{ flex: 1, background: "#ffd500" }} />
          <div style={{ flex: 1, background: "#ffffff" }} />
        </div>
      </div>
    ),
    size,
  );
}
