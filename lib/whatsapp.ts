/** wa.me link with a pre-filled message. `number` = digits only, international (2126…). */
export function whatsappLink(number: string, message: string) {
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
