"use client";
import { useEffect } from "react";
import { track, type TrackEvent } from "@/lib/track";

/** Fires one analytics event when the page is shown (e.g. view_item on product pages). */
export function TrackView({ event, params }: { event: TrackEvent; params?: Record<string, unknown> }) {
  useEffect(() => {
    track(event, params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
