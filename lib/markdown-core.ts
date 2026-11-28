/**
 * Markdown → safe HTML for admin- or automation-written content (product descriptions, blog posts).
 * - Raw HTML in the source is shown as text, never executed.
 * - Links/images only keep http(s), mailto, tel, relative and #anchor URLs (no javascript:/data:).
 */
import { Marked, type Tokens } from "marked";

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#|\.{0,2}\/)/i;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeHref = (href: string) => (SAFE_URL.test(href.trim()) ? esc(href.trim()) : "#");

const md = new Marked({
  gfm: true,
  renderer: {
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return esc(text);
    },
    link({ href, title, tokens }: Tokens.Link) {
      const inner = this.parser.parseInline(tokens);
      const external = /^https?:/i.test(href) && !href.includes("3dino.ma");
      return `<a href="${safeHref(href)}"${title ? ` title="${esc(title)}"` : ""}${external ? ' rel="noopener" target="_blank"' : ""}>${inner}</a>`;
    },
    image({ href, title, text }: Tokens.Image) {
      if (!/^(https?:|\/)/i.test(href.trim())) return esc(text);
      return `<img src="${esc(href.trim())}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ""} loading="lazy" decoding="async">`;
    },
  },
});

export function renderMarkdown(source: string): string {
  return md.parse(source, { async: false }) as string;
}
