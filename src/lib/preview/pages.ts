/**
 * Сайт из нескольких страниц в одном поле HTML.
 * Страницы разделяет строка-комментарий: <!-- страница: obo-mne.html -->
 * Всё, что выше первой такой строки, — главная страница index.html.
 */
export type SitePage = { name: string; html: string };

const MARKER = /^[ \t]*<!--\s*страница:\s*([a-z0-9-]+\.html)\s*-->[ \t]*$/gim;

export function splitPages(html: string): SitePage[] {
  const pages: SitePage[] = [];
  let name = "index.html";
  let from = 0;
  for (const m of html.matchAll(MARKER)) {
    pages.push({ name, html: html.slice(from, m.index) });
    name = m[1]!.toLowerCase();
    from = m.index + m[0].length;
  }
  pages.push({ name, html: html.slice(from) });
  return pages;
}

/** Для предпросмотра: одна страница — без изменений, несколько — каждая в своей обёртке. */
export function wrapPages(html: string): string {
  const pages = splitPages(html);
  if (pages.length === 1) return html;
  return pages
    .map((p, i) => `<div data-cq-page="${p.name}"${i === 0 ? "" : ' style="display:none"'}>${p.html}</div>`)
    .join("");
}
