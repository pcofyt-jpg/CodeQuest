import { PREVIEW_CSP } from "./buildDocument";

/**
 * Живой вывод разминки. Документ открывается только в iframe
 * sandbox="allow-scripts" без allow-same-origin: нет доступа к localStorage родителя.
 */
export function buildWarmupPreview(code: string, lang: "html" | "css" | "js" | "py"): string {
  let body = "";
  if (lang === "css") {
    body = `<style>${code}</style><h2>Маяк</h2><p>Короткий текст.</p>`;
  } else if (lang === "js") {
    body = `<p id="note">Пока пусто</p><p id="label">Метка</p><script>
const note = document.getElementById("note");
const label = document.getElementById("label");
try { ${code} } catch (e) {}
</script>`;
  } else if (lang === "py") {
    const text = code.includes("Маяк") ? "Маяк" : code.includes("print") ? "вывод" : "шаг";
    body = `<pre class="out">${text}</pre>`;
  } else {
    body = code;
  }
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
<style>
  html,body{margin:0;background:#1b1714;color:#f6efe6;font:16px/1.45 system-ui,sans-serif;padding:10px}
  h1,h2,h3,p{margin:.3em 0}
  .out{white-space:pre-wrap;margin:0;font:16px/1.45 ui-monospace,monospace}
</style></head><body>${body}</body></html>`;
}
