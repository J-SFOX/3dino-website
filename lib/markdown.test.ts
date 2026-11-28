import { expect, test } from "vitest";
import { renderMarkdown } from "./markdown-core";

test("javascript: and data: links are neutralised, normal links kept", () => {
  const html = renderMarkdown("[x](javascript:alert(1)) [y](/imprimantes-3d) [z](https://3dino.ma) ![i](data:text/html,1)");
  expect(html).not.toMatch(/javascript:|data:/);
  expect(html).toContain('href="/imprimantes-3d"');
  expect(html).toContain('href="https://3dino.ma"');
});

test("raw HTML is escaped, not executed", () => {
  const html = renderMarkdown("Hello <script>alert(1)</script> <img src=x onerror=alert(1)>");
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<img src=x");
  expect(html).toContain("&lt;script&gt;");
});

test("blockquotes and code spans render correctly", () => {
  expect(renderMarkdown("> une citation")).toContain("<blockquote>");
  expect(renderMarkdown("`a < b`")).toContain("<code>a &lt; b</code>");
});
