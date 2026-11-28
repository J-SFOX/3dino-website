"use client";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Main image + thumbnails. Only rendered when the product has real photos. */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-card bg-paper">
        <Image src={images[i]} alt={alt} fill priority sizes="(min-width: 1024px) 560px, 92vw" className="object-contain p-4" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, n) => (
            <li key={src}>
              <button type="button" onClick={() => setI(n)} aria-label={`${alt} – ${n + 1}`} aria-current={n === i} className={cn("relative block aspect-square w-full overflow-hidden rounded-xl bg-paper ring-2", n === i ? "ring-ink" : "ring-transparent hover:ring-line-strong")}>
                <Image src={src} alt="" fill sizes="100px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
