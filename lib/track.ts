/** Placeholder: implemented in the tracking step (plan Task 8). Same signature. */
export type TrackEvent = "whatsapp_click" | "view_item" | "add_to_cart" | "begin_checkout" | "purchase" | "generate_lead" | "quiz_complete";
export function track(_event: TrackEvent, _params?: Record<string, unknown>) {}
