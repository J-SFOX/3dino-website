"use client";
import { ConvexHttpClient } from "convex/browser";

/** One-shot HTTP calls for public forms (orders, leads). No websocket on public pages = lighter, faster. */
let client: ConvexHttpClient | null = null;
export function convexHttp() {
  if (!client) client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
  return client;
}
