import type { Check, ProjectFiles } from "@/content/lessons/types";
import { COLOR_FROM_VAR_DOM_SOURCE, COLOR_FROM_VAR_SOURCE } from "@/lib/checks/colorFromVar";
import { INFINITE_LOOP_MARKER, loopRuntime, parseLoopError, protectLoops } from "./loopProtect";
import { resolveLibraryImages } from "@/content/images";
import { resolveLibrarySounds } from "@/content/sounds";
import { splitPages, wrapPages } from "./pages";

/**
 * Собирает HTML-документ, который загружается в изолированный iframe.
 *
 * Слои защиты (подробно — docs/adr/0001-preview-isolation.md):
 *  1. iframe sandbox="allow-scripts" без allow-same-origin → непрозрачный origin:
 *     нет доступа к DOM, cookies и localStorage приложения;
 *  2. CSP внутри документа: никаких сетевых запросов и внешних ресурсов;
 *  3. CSP приложения frame-src 'none': фрейм не может уйти на чужой сайт;
 *  4. защита циклов: зависший цикл прерывается, а не замораживает студию.
 */

export const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "font-src data:",
  "media-src data: blob:",
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

export const LOOP_LIMIT_MS = 1000;

/** Проверки, которые выполняются внутри предпросмотра (им нужен живой DOM). */
export type DomCheck = Exclude<Check, { kind: "source" } | { kind: "noErrors" } | { kind: "structureOk" }>;

export function isDomCheck(check: Check): check is DomCheck {
  return check.kind !== "source" && check.kind !== "noErrors" && check.kind !== "structureOk";
}

export type PreviewMessage =
  | { type: "console"; level: "log" | "info" | "warn" | "error" | "alert"; text: string }
  | { type: "error"; message: string; line: number; column: number }
  | { type: "checks"; results: boolean[] }
  /** код ребёнка изменил localStorage: студия запоминает его до перезапуска */
  | { type: "storage"; data: Record<string, string> }
  /** документ ребёнка полностью загрузился (а не чужая страница) */
  | { type: "loaded" };

export type BuiltPreview = {
  html: string;
  /** строка документа, с которой начинается JS ребёнка (для перевода номеров строк) */
  jsStartLine: number;
  jsLineCount: number;
  /** строка в JS ребёнка для каждого цикла (для ошибки «бесконечный цикл») */
  loopLines: number[];
  syntaxError: { message: string; line: number; column: number } | null;
};

/** Безопасно встраивает JSON внутрь <script>. */
function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
}

/** Не даёт тексту ребёнка случайно закрыть служебный тег раньше времени. */
function escapeClosingTag(text: string, tag: "style" | "script"): string {
  return text.replace(new RegExp(`</${tag}`, "gi"), `<\\/${tag}`);
}

function bridgeScript(config: {
  token: string;
  checks: DomCheck[] | null;
  marker: string;
  storage: Record<string, string>;
  pages: string[];
}): string {
  return `(function (cfg) {
  "use strict";
  ${COLOR_FROM_VAR_SOURCE}
  ${COLOR_FROM_VAR_DOM_SOURCE}
  var LAYOUT_KINDS = { styleMatches: 1, noOverflow: 1, stacked: 1 };
  function needsLayout(checks) {
    for (var i = 0; i < checks.length; i++) if (LAYOUT_KINDS[checks[i].kind] || checks[i].layout) return true;
    return false;
  }
  // Проверки раскладки — только после ненулевой ширины и отрисовки кадра (CQ-022).
  // Ширина 0 не считается проходом и не отправляет результат: проверка ждёт кадр.
  function framePainted() {
    var tries = 0;
    function paintTwice() {
      return new Promise(function (resolve) {
        requestAnimationFrame(function () { requestAnimationFrame(resolve); });
      });
    }
    return (async function () {
      while (tries < 40) {
        if (window.innerWidth > 0) {
          await paintTwice();
          if (window.innerWidth > 0) {
            void document.documentElement.offsetWidth;
            await paintTwice();
            return window.innerWidth > 0;
          }
        }
        await wait(50);
        tries++;
      }
      return false;
    })();
  }
  var parentWin = window.parent;
  function send(msg) {
    msg.cq = "preview"; msg.token = cfg.token;
    try { parentWin.postMessage(msg, "*"); } catch (e) {}
  }
  // В песочнице настоящего localStorage нет — даём ребёнку такой же, но в памяти студии.
  var store = new Map(Object.entries(cfg.storage || {}));
  function storeChanged() { send({ type: "storage", data: Object.fromEntries(store) }); }
  Object.defineProperty(window, "localStorage", { configurable: true, value: {
    getItem: function (k) { k = String(k); return store.has(k) ? store.get(k) : null; },
    setItem: function (k, v) {
      k = String(k); v = String(v);
      if (v.length > 20000 || (!store.has(k) && store.size >= 50)) throw new Error("Память сайта заполнена");
      store.set(k, v); storeChanged();
    },
    removeItem: function (k) { store.delete(String(k)); storeChanged(); },
    clear: function () { store.clear(); storeChanged(); }
  } });
  // Во время проверки звук не играем, а только считаем запуски.
  var played = 0;
  if (cfg.checks) HTMLMediaElement.prototype.play = function () { played++; return Promise.resolve(); };
  function showPage(name) {
    document.querySelectorAll("[data-cq-page]").forEach(function (p) {
      p.style.display = p.getAttribute("data-cq-page") === name ? "" : "none";
    });
    window.scrollTo(0, 0);
  }
  function fmt(v) {
    try {
      if (typeof v === "string") return v;
      if (v instanceof Error) return v.name + ": " + v.message;
      if (typeof Element !== "undefined" && v instanceof Element) return "<" + v.tagName.toLowerCase() + ">";
      if (typeof v === "function") return "функция " + (v.name || "");
      var s = JSON.stringify(v);
      return s === undefined ? String(v) : s;
    } catch (e) { return String(v); }
  }
  var sent = 0;
  function sendConsole(level, text) {
    if (sent++ > 300) return;
    send({ type: "console", level: level, text: String(text).slice(0, 1000) });
  }
  ["log", "info", "warn", "error"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      sendConsole(level, Array.prototype.map.call(arguments, fmt).join(" "));
      try { original.apply(console, arguments); } catch (e) {}
    };
  });
  window.addEventListener("error", function (e) {
    var message = String(e.message || "Ошибка");
    var at = message.indexOf(cfg.marker);
    if (at !== -1) message = message.slice(at);
    send({ type: "error", message: message, line: e.lineno || 0, column: e.colno || 0 });
  });
  window.addEventListener("unhandledrejection", function (e) {
    send({ type: "error", message: "Ошибка в обещании (Promise): " + fmt(e.reason), line: 0, column: 0 });
  });

  // Модальные окна в песочнице запрещены — показываем сообщение прямо на странице.
  function toast(text) {
    var box = document.createElement("div");
    box.textContent = text;
    box.setAttribute("style", "position:fixed;left:12px;right:12px;bottom:12px;padding:12px 14px;border-radius:10px;background:#1b2440;color:#fff;font:15px/1.4 system-ui,sans-serif;z-index:2147483647;box-shadow:0 6px 20px rgba(0,0,0,.25)");
    (document.body || document.documentElement).appendChild(box);
    setTimeout(function () { box.remove(); }, 3000);
  }
  window.alert = function (m) { sendConsole("alert", fmt(m)); toast(fmt(m)); };
  window.confirm = function () { sendConsole("warn", "confirm() в предпросмотре не работает и всегда возвращает false."); return false; };
  window.prompt = function () { sendConsole("warn", "prompt() в предпросмотре не работает и всегда возвращает null."); return null; };

  // Ссылки на другие страницы не открываем (а внешние ещё и блокирует CSP приложения).
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) !== "#") {
      e.preventDefault();
      if (cfg.pages.length > 1 && cfg.pages.indexOf(href) !== -1) { showPage(href); return; }
      sendConsole("warn", "Ссылка «" + href + "» не открывается в предпросмотре — здесь работает только твоя страница.");
    }
  }, true);

  window.addEventListener("load", function () { send({ type: "loaded" }); });

  if (!cfg.checks) return;

  // Проверка не должна зависеть от таймеров: браузер может сильно замедлять их
  // в невидимых фреймах (энергосбережение, фоновая вкладка). Обработчики кликов
  // срабатывают сразу, поэтому текст читаем без ожидания, а «уступить ход»
  // браузеру помогает MessageChannel — его не замедляют как setTimeout.
  function yieldTask() {
    return new Promise(function (r) {
      var ch = new MessageChannel();
      ch.port1.onmessage = function () { r(); };
      ch.port2.postMessage(0);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function textOf(sel) { var el = document.querySelector(sel); return el ? (el.textContent || "").trim() : null; }
  // Контраст по формуле WCAG: относительная яркость цвета текста и ближайшего непрозрачного фона.
  function parseRgb(s) {
    var m = /rgba?\\(([^)]+)\\)/.exec(s || "");
    if (!m) return null;
    var p = m[1].split(",").map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function luminance(c) {
    var a = [c.r, c.g, c.b].map(function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrastOf(node) {
    var fg = parseRgb(getComputedStyle(node).color);
    var bg = null;
    for (var n = node; n; n = n.parentElement) {
      var b = parseRgb(getComputedStyle(n).backgroundColor);
      if (b && b.a > 0) { bg = b; break; }
    }
    if (!fg) return 0;
    if (!bg) bg = { r: 255, g: 255, b: 255, a: 1 };
    var l1 = luminance(fg), l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  /** Ждёт, пока текст изменится: сразу, после хода браузера и, в крайнем случае, после короткого таймера. */
  async function textAfterClick(sel, before) {
    var t = textOf(sel);
    if (t !== before) return t;
    await yieldTask();
    t = textOf(sel);
    if (t !== before) return t;
    await wait(50); // для обработчиков, которые сами меняют текст через setTimeout
    return textOf(sel);
  }
  function pageSnapshot() {
    var parts = [];
    var root = document.documentElement;
    parts.push(root ? root.innerHTML : "");
    parts.push(document.body ? (document.body.textContent || "") : "");
    var all = document.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var node = all[i];
      parts.push(node.tagName);
      parts.push(node.className && node.className.toString ? node.className.toString() : String(node.className || ""));
      if (node.getAttribute) {
        parts.push(node.getAttribute("style") || "");
        parts.push(node.getAttribute("hidden") || "");
        parts.push(node.getAttribute("aria-hidden") || "");
      }
      if ("value" in node) parts.push(String(node.value || ""));
      try {
        var cs = getComputedStyle(node);
        parts.push(cs.display, cs.visibility, cs.opacity, cs.color, cs.backgroundColor, cs.left, cs.top, cs.transform);
      } catch (e) {}
      if (node.tagName === "CANVAS") {
        try { parts.push(node.toDataURL()); } catch (e2) {}
      }
    }
    return parts.join("\u0001");
  }
  async function pageChangedSince(before) {
    if (pageSnapshot() !== before) return true;
    await yieldTask();
    if (pageSnapshot() !== before) return true;
    await wait(50);
    return pageSnapshot() !== before;
  }
  function isIgnoredButton(btn, ignoreIds, ignoreText) {
    var id = btn.id || "";
    if (ignoreIds && ignoreIds.indexOf(id) !== -1) return true;
    var text = (btn.textContent || "").trim();
    if (ignoreText && ignoreText.indexOf(text) !== -1) return true;
    return false;
  }
  async function newButtonChangesPage(c) {
    var buttons = document.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (isIgnoredButton(btn, c.ignoreIds || [], c.ignoreText || [])) continue;
      var before = pageSnapshot();
      btn.click();
      if (await pageChangedSince(before)) return true;
    }
    return false;
  }
  async function tryAction(before, act) {
    try { act(); } catch (e) {}
    if (pageSnapshot() !== before) return true;
    await yieldTask();
    return pageSnapshot() !== before;
  }
  async function playerActionChangesPage() {
    var start = pageSnapshot();
    var buttons = document.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (await tryAction(start, function () { btn.click(); })) return true;
    }
    var fields = document.querySelectorAll("input, textarea, select");
    for (var f = 0; f < fields.length; f++) {
      var field = fields[f];
      if (await tryAction(start, function () {
        field.value = field.value ? field.value + "1" : "1";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new Event("change", { bubbles: true }));
        if (field.form) field.form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      })) return true;
    }
    var keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Enter", "a", "w", "s", "d"];
    var targets = [document.activeElement, document.body, document.documentElement, document, window];
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      for (var t = 0; t < targets.length; t++) {
        var where = targets[t];
        if (!where) continue;
        if (await tryAction(start, function () {
          where.dispatchEvent(new KeyboardEvent("keydown", { key: key, code: key === " " ? "Space" : key, bubbles: true }));
          where.dispatchEvent(new KeyboardEvent("keyup", { key: key, code: key === " " ? "Space" : key, bubbles: true }));
        })) return true;
      }
    }
    await wait(50);
    return pageSnapshot() !== start;
  }
  async function runOne(c) {
    var el;
    switch (c.kind) {
      case "exists":
        return !!document.querySelector(c.selector);
      case "text":
        var t = textOf(c.selector);
        if (t === null) return false;
        if (c.minLength && t.length < c.minLength) return false;
        if (c.notEquals && c.notEquals.some(function (x) { return x.trim().toLowerCase() === t.toLowerCase(); })) return false;
        return true;
      case "styleNot":
        el = document.querySelector(c.selector);
        if (!el) return false;
        var v = getComputedStyle(el).getPropertyValue(c.property).trim();
        return c.values.indexOf(v) === -1;
      case "newButtonChangesPage":
        return await newButtonChangesPage(c);
      case "playerActionChangesPage":
        return await playerActionChangesPage();
      case "clickChangesText":
        el = document.querySelector(c.click);
        var before = textOf(c.watch);
        if (!el || before === null) return false;
        el.click();
        return (await textAfterClick(c.watch, before)) !== before;
      case "clickSequence":
        el = document.querySelector(c.click);
        if (!el) return false;
        for (var i = 0; i < c.expect.length; i++) {
          var prev = textOf(c.watch);
          el.click();
          if ((await textAfterClick(c.watch, prev)) !== c.expect[i]) return false;
        }
        return true;
      case "count":
        var found = document.querySelectorAll(c.selector).length;
        return found >= c.min && (c.max === undefined || found <= c.max);
      case "canvasPainted":
        el = document.querySelector(c.selector);
        if (!el || !el.getContext) return false;
        var px = el.getContext("2d").getImageData(0, 0, el.width, el.height).data, painted = 0;
        for (var pi = 3; pi < px.length; pi += 4) if (px[pi] > 0) painted++;
        return painted >= c.minPixels;
      case "contrast":
        el = document.querySelector(c.selector);
        return !!el && contrastOf(el) >= c.min;
      case "styleMatches":
        el = document.querySelector(c.selector);
        if (!el) return false;
        return new RegExp(c.pattern).test(getComputedStyle(el).getPropertyValue(c.property).trim());
      case "order":
        var prev = null;
        for (var o = 0; o < c.selectors.length; o++) {
          var cur = document.querySelector(c.selectors[o]);
          if (!cur) return false;
          if (prev && !(prev.compareDocumentPosition(cur) & Node.DOCUMENT_POSITION_FOLLOWING)) return false;
          prev = cur;
        }
        return true;
      case "stacked":
        var items = document.querySelectorAll(c.selector);
        if (items.length < 2) return false;
        for (var s = 1; s < items.length; s++) {
          var r1 = items[s - 1].getBoundingClientRect(), r2 = items[s].getBoundingClientRect();
          if (c.direction === "vertical" ? r2.top < r1.bottom - 2 : (r2.left < r1.right - 2 || Math.abs(r2.top - r1.top) > r1.height)) return false;
        }
        return true;
      case "styleIs":
        el = document.querySelector(c.selector);
        if (!el) return false;
        return c.values.indexOf(getComputedStyle(el).getPropertyValue(c.property).trim()) !== -1;
      case "colorFromVar":
        return runColorFromVar(c);
      case "attr":
        el = document.querySelector(c.selector);
        if (!el) return false;
        var val = (el.getAttribute(c.attribute) || "").trim();
        if (c.minLength && val.length < c.minLength) return false;
        if (c.pattern && !new RegExp(c.pattern).test(val)) return false;
        return val.length > 0;
      case "anchorsResolve":
        var box = document.querySelector(c.selector);
        if (!box) return false;
        var links = box.querySelectorAll('a[href^="#"]');
        if (links.length < c.min) return false;
        for (var a = 0; a < links.length; a++) {
          var id = decodeURIComponent((links[a].getAttribute("href") || "").slice(1));
          if (!id || !document.getElementById(id)) return false;
        }
        return true;
      case "noOverflow":
        return document.documentElement.scrollWidth <= window.innerWidth + 1;
      case "scenario":
        for (var k = 0; k < c.steps.length; k++) {
          var st = c.steps[k];
          if (st.click) {
            var target = document.querySelector(st.click);
            if (!target) return false;
            for (var n = 0; n < (st.times || 1); n++) { target.click(); await yieldTask(); }
          } else if (st.type) {
            var field = document.querySelector(st.type.selector);
            if (!field) return false;
            field.value = st.type.value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
            field.dispatchEvent(new Event("change", { bubbles: true }));
            await yieldTask();
          } else if (st.key) {
            for (var q = 0; q < (st.times || 1); q++) {
              var where = document.activeElement || document.body;
              where.dispatchEvent(new KeyboardEvent("keydown", { key: st.key, code: st.key, bubbles: true }));
              where.dispatchEvent(new KeyboardEvent("keyup", { key: st.key, code: st.key, bubbles: true }));
              await yieldTask();
            }
          } else if (st.pointer) {
            var area = document.querySelector(st.pointer.selector);
            if (!area) return false;
            var box2 = area.getBoundingClientRect();
            var at = { bubbles: true, clientX: box2.left + st.pointer.x, clientY: box2.top + st.pointer.y };
            area.dispatchEvent(new PointerEvent("pointermove", at));
            area.dispatchEvent(new MouseEvent("mousemove", at));
            await yieldTask();
          } else if (typeof st.played === "number") {
            if (played < st.played) return false;
          } else if (st.stored) {
            if (store.get(st.stored.key) !== st.stored.equals) return false;
          } else if (typeof st.wait === "number") {
            await wait(st.wait);
          } else if (st.expect) {
            var ex = st.expect;
            var node = document.querySelector(ex.selector);
            if (!node) return false;
            var txt = (node.textContent || "").trim();
            if (ex.equals !== undefined && txt !== ex.equals) return false;
            if (ex.contains !== undefined && txt.toLowerCase().indexOf(ex.contains.toLowerCase()) === -1) return false;
            if (ex.matches !== undefined && !new RegExp(ex.matches).test(txt)) return false;
            if (ex.style && getComputedStyle(node).getPropertyValue(ex.style.property).trim() !== ex.style.equals) return false;
            if (ex.from) {
              var key = textOf(ex.from.selector);
              if (key === null || !(key in ex.from.map) || txt !== ex.from.map[key]) return false;
            }
          }
        }
        return true;
      case "clickDistinct":
        el = document.querySelector(c.click);
        if (!el) return false;
        var seen = {}, n = 0;
        for (var j = 0; j < c.clicks; j++) {
          el.click();
          var s = textOf(c.watch);
          if (s && !seen[s]) { seen[s] = true; n++; }
          if (n >= c.minDistinct) break;
          if (j % 10 === 9) await yieldTask();
        }
        return n >= c.minDistinct;
    }
    return false;
  }
  window.addEventListener("load", function () {
    yieldTask().then(async function () {
      if (needsLayout(cfg.checks)) {
        var ready = await framePainted();
        if (!ready || window.innerWidth <= 0) return;
      }
      var results = [];
      for (var k = 0; k < cfg.checks.length; k++) {
        if (LAYOUT_KINDS[cfg.checks[k].kind] && window.innerWidth <= 0) return;
        try { results.push(await runOne(cfg.checks[k])); }
        catch (e) { results.push(false); }
      }
      if (needsLayout(cfg.checks) && window.innerWidth <= 0) return;
      send({ type: "checks", results: results });
    });
  });
})(${jsonForScript(config)});`;
}

export function buildPreviewDocument(
  rawFiles: ProjectFiles,
  options: { token: string; checks?: DomCheck[]; loopLimitMs?: number; storage?: Record<string, string> },
): BuiltPreview {
  // Картинки из библиотеки студии: kartinki/kot.svg и kartinki/имя.png → data:…
  // (переводов строк не добавляет, поэтому номера строк в ошибках не сдвигаются)
  const files: ProjectFiles = {
    html: resolveLibrarySounds(resolveLibraryImages(wrapPages(rawFiles.html))),
    css: resolveLibraryImages(rawFiles.css),
    js: resolveLibrarySounds(resolveLibraryImages(rawFiles.js)),
  };
  const protectedJs = protectLoops(files.js);
  const userJs = protectedJs.ok ? escapeClosingTag(protectedJs.code, "script") : "";

  const head = [
    "<!doctype html>",
    '<html lang="ru">',
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">`,
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<script>${loopRuntime(options.loopLimitMs ?? LOOP_LIMIT_MS)}\n${bridgeScript({
      token: options.token,
      checks: options.checks ?? null,
      marker: INFINITE_LOOP_MARKER,
      storage: options.storage ?? {},
      pages: splitPages(rawFiles.html).map((p) => p.name),
    })}</script>`,
    `<style>\n${escapeClosingTag(files.css, "style")}\n</style>`,
    "</head>",
    "<body>",
    files.html,
    "<script>",
  ].join("\n");

  const jsStartLine = head.split("\n").length;
  const html = `${head}${userJs}\n</script>\n</body>\n</html>`;

  return {
    html,
    jsStartLine,
    jsLineCount: rawFiles.js.split("\n").length,
    loopLines: protectedJs.ok ? protectedJs.loopLines : [],
    syntaxError: protectedJs.ok ? null : protectedJs.error,
  };
}

/** Строка в JS ребёнка, где находится ошибка: для остановленного цикла — строка цикла. */
export function errorLine(built: BuiltPreview, message: string, documentLine: number): number | null {
  const loopId = parseLoopError(message);
  if (loopId !== null) return built.loopLines[loopId] ?? null;
  return toUserJsLine(built, documentLine);
}

/** Переводит номер строки документа в номер строки JS-файла ребёнка. */
export function toUserJsLine(built: BuiltPreview, documentLine: number): number | null {
  const line = documentLine - built.jsStartLine + 1;
  return line >= 1 && line <= built.jsLineCount ? line : null;
}

export function isPreviewMessage(data: unknown, token: string): data is PreviewMessage {
  if (typeof data !== "object" || data === null) return false;
  const d = data as Record<string, unknown>;
  return d.cq === "preview" && d.token === token && typeof d.type === "string";
}
