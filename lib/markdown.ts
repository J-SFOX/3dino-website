import "server-only";
import { marked } from "marked";

/** Markdown → HTML for admin-written content (product descriptions, blog posts). Raw HTML tags are escaped. */
export function renderMarkdown(md: string): string {
  const safe = md.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return marked.parse(safe, { async: false, gfm: true, breaks: false }) as string;
}
