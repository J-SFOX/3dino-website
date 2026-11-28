/** Price in Moroccan dirhams, e.g. "4 930 DH". Same output on server and client. */
export function formatMad(amount: number) {
  const n = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${n} DH`;
}

export function formatDate(ms: number, locale: string) {
  return new Date(ms).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" });
}
