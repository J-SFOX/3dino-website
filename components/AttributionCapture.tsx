"use client";
import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";

/** Records the visitor's first-touch source once per page load. Renders nothing. */
export function AttributionCapture() {
  useEffect(() => captureAttribution(), []);
  return null;
}
