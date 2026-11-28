"use client";
import type { ComponentProps } from "react";
import { track, type TrackEvent } from "@/lib/track";

/** External <a> that fires an analytics event on click (WhatsApp, mailto, tel). */
export function TrackedLink({ event, params, onClick, ...rest }: ComponentProps<"a"> & { event: TrackEvent; params?: Record<string, unknown> }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, params);
        onClick?.(e);
      }}
    />
  );
}
