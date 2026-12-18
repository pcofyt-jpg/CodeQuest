/**
 * Проверка colorFromVar (CQ-037, правило М19, вариант А).
 *
 * Разбор селектора и сравнение контраста живут одной строкой скрипта:
 * её же получает песочница предпросмотра (там есть CSSOM) и юнит-тесты.
 * Регулярки из черновиков методиста за образец не берутся: селектор
 * разбирается по грамматике CSS, цвет — через CSSOM в предпросмотре.
 */

/** Чистые функции. Без обратных кавычек: строка вставляется в скрипт предпросмотра. */
export const COLOR_FROM_VAR_SOURCE = `
function splitSelectorList(input) {
  var parts = [];
  var current = "";
  var depth = 0;
  var quote = "";
  for (var i = 0; i < input.length; i++) {
    var c = input.charAt(i);
    if (quote) {
      current += c;
      if (c === "\\\\") { current += input.charAt(++i); continue; }
      if (c === quote) quote = "";
      continue;
    }
    if (c === "\\"" || c === "'") { quote = c; current += c; continue; }
    if (c === "(" || c === "[") depth++;
    else if ((c === ")" || c === "]") && depth > 0) depth--;
    else if (c === "," && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += c;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}
function lastCompound(selector) {
  var depth = 0;
  var quote = "";
  var last = "";
  var current = "";
  function flush() {
    if (current.trim()) last = current.trim();
    current = "";
  }
  for (var i = 0; i < selector.length; i++) {
    var c = selector.charAt(i);
    if (quote) {
      current += c;
      if (c === "\\\\") { current += selector.charAt(++i); continue; }
      if (c === quote) quote = "";
      continue;
    }
    if (c === "\\"" || c === "'") { quote = c; current += c; continue; }
    if (c === "(" || c === "[") { depth++; current += c; continue; }
    if ((c === ")" || c === "]") && depth > 0) { depth--; current += c; continue; }
    if (depth === 0 && (c === ">" || c === "+" || c === "~")) { flush(); continue; }
    if (depth === 0 && (c === " " || c === "\\t" || c === "\\n" || c === "\\r" || c === "\\f")) {
      if (current.trim()) flush();
      continue;
    }
    current += c;
  }
  if (current.trim()) last = current.trim();
  return last;
}
function compoundHasType(compound, tag) {
  if (!compound || compound.charAt(0) === "." || compound.charAt(0) === "#" || compound.charAt(0) === "[" || compound.charAt(0) === ":" || compound.charAt(0) === "*") return false;
  var ident = "";
  for (var i = 0; i < compound.length; i++) {
    var c = compound.charAt(i);
    if ((c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9") || c === "_" || c === "-") ident += c;
    else break;
  }
  return ident.toLowerCase() === tag;
}
function selectorGroupTargetsTag(selectorText, tag) {
  var wanted = String(tag || "").toLowerCase();
  if (!wanted) return false;
  var list = splitSelectorList(String(selectorText || ""));
  for (var i = 0; i < list.length; i++) {
    if (compoundHasType(lastCompound(list[i]), wanted)) return true;
  }
  return false;
}
function colorValueWithoutPriority(declaration) {
  var v = String(declaration || "").trim().replace(/;+\\s*$/, "");
  return v.replace(/\\s*!\\s*important\\s*$/i, "").trim();
}
function specifiedColorUsesVariable(value, variable, allowFallback) {
  var v = String(value || "").trim().toLowerCase();
  var name = String(variable || "").trim().toLowerCase();
  if (!v || !name) return false;
  if (allowFallback) return v.indexOf("var(") === 0 && v.indexOf(name) !== -1;
  var m = /^var\\(\\s*(--[\\w-]+)\\s*\\)$/.exec(v);
  return !!m && m[1] === name;
}
function isRealColorValue(value) {
  var v = String(value || "").trim().toLowerCase();
  if (!v) return false;
  return v !== "initial" && v !== "inherit" && v !== "unset" && v !== "revert" && v !== "revert-layer";
}
function blendOver(front, back) {
  var a = front.a + back.a * (1 - front.a);
  if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  function ch(f, b) { return (f * front.a + b * back.a * (1 - front.a)) / a; }
  return { r: ch(front.r, back.r), g: ch(front.g, back.g), b: ch(front.b, back.b), a: a };
}
function resolveBackground(layers) {
  var paint = [];
  for (var i = 0; i < layers.length; i++) {
    var layer = layers[i];
    if (layer.image && layer.image !== "none") return { kind: "skip" };
    if (layer.color && layer.color.a > 0) paint.push(layer.color);
    if (layer.color && layer.color.a >= 1) break;
  }
  var acc = { r: 255, g: 255, b: 255, a: 1 };
  for (var j = paint.length - 1; j >= 0; j--) acc = blendOver(paint[j], acc);
  return { kind: "color", r: acc.r, g: acc.g, b: acc.b };
}
function contrastRatio(fg, bg) {
  function lin(v) {
    v = v / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function L(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  var l1 = L(fg), l2 = L(bg);
  var hi = l1 > l2 ? l1 : l2;
  var lo = l1 > l2 ? l2 : l1;
  return (hi + 0.05) / (lo + 0.05);
}
function contrastMeets(ratio, min) {
  return ratio >= min;
}
function foregroundPassesContrast(fg, bg, min) {
  // D30: transparent и альфа < 1 — это ✗, даже если непрозрачный вариант того же RGB прошёл бы 3:1.
  if (!fg || !(fg.a >= 1)) return false;
  return contrastMeets(contrastRatio(fg, bg), min);
}
function parseHexColor(hex) {
  var h = String(hex || "").replace("#", "").trim();
  if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
  if (h.length !== 6) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
`;

/** Обход CSSOM в предпросмотре. Вызывает функции из COLOR_FROM_VAR_SOURCE. */
export const COLOR_FROM_VAR_DOM_SOURCE = `
function eachStyleRule(visit) {
  function walk(rules) {
    if (!rules) return;
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rule.type === 1) visit(rule);
      else if (rule.cssRules) walk(rule.cssRules);
    }
  }
  for (var s = 0; s < document.styleSheets.length; s++) {
    try { walk(document.styleSheets[s].cssRules); } catch (e) {}
  }
}
function rootDeclaresVariable(variable) {
  var found = false;
  eachStyleRule(function (rule) {
    if (found) return;
    var value = rule.style.getPropertyValue(variable);
    if (!value || !String(value).trim()) return;
    var parts = splitSelectorList(rule.selectorText || "");
    for (var i = 0; i < parts.length; i++) {
      try {
        if (document.documentElement.matches(parts[i])) { found = true; return; }
      } catch (e) {}
    }
  });
  return found;
}
function ruleUsesVarOnTag(tag, variable, allowFallback) {
  var found = false;
  eachStyleRule(function (rule) {
    if (found) return;
    if (!selectorGroupTargetsTag(rule.selectorText || "", tag)) return;
    if (specifiedColorUsesVariable(rule.style.getPropertyValue("color"), variable, allowFallback)) found = true;
  });
  return found;
}
function parseComputedColor(s) {
  var m = /rgba?\\(\\s*([0-9.]+)[,\\s]+([0-9.]+)[,\\s]+([0-9.]+)(?:[,\\s\\/]+([0-9.]+%?))?\\s*\\)/.exec(s || "");
  if (!m) return null;
  var a = 1;
  if (m[4] != null && m[4] !== "") {
    a = m[4].charAt(m[4].length - 1) === "%" ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  }
  return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]), a: a };
}
function colorOf(value) {
  var probe = document.createElement("span");
  probe.style.color = value;
  (document.body || document.documentElement).appendChild(probe);
  var out = getComputedStyle(probe).color;
  probe.remove();
  return out;
}
function backgroundOf(node) {
  var layers = [];
  for (var n = node; n; n = n.parentElement) {
    var cs = getComputedStyle(n);
    layers.push({ image: cs.backgroundImage || "none", color: parseComputedColor(cs.backgroundColor) });
  }
  return resolveBackground(layers);
}
function runColorFromVar(c) {
  var el = document.querySelector(c.selector);
  if (!el) return false;
  var variable = c.variable;
  if (!rootDeclaresVariable(variable)) return false;
  var specified = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  if (!isRealColorValue(specified)) return false;
  if (c.valueMustBeColor && (typeof CSS === "undefined" || !CSS.supports("color", specified))) return false;
  if ((c.sourceMustUseVar || c.allowInherited === false) && !ruleUsesVarOnTag(c.selector, variable, !!c.allowFallback)) return false;
  var computed = getComputedStyle(el).getPropertyValue(c.property).trim();
  if (computed !== colorOf(specified).trim()) return false;
  var bg = backgroundOf(el);
  if (bg.kind === "skip") return c.uncomputableBackground === "skip";
  var fg = parseComputedColor(computed);
  return foregroundPassesContrast(fg, bg, c.minContrast);
}
`;

export type Rgb = { r: number; g: number; b: number };
export type ColorFromVarHelpers = {
  selectorGroupTargetsTag: (selectorText: string, tag: string) => boolean;
  specifiedColorUsesVariable: (value: string, variable: string, allowFallback: boolean) => boolean;
  isRealColorValue: (value: string) => boolean;
  resolveBackground: (
    layers: { image: string; color: { r: number; g: number; b: number; a: number } | null }[],
  ) => { kind: "skip" } | { kind: "color"; r: number; g: number; b: number };
  contrastRatio: (fg: Rgb, bg: Rgb) => number;
  contrastMeets: (ratio: number, min: number) => boolean;
  foregroundPassesContrast: (
    fg: { r: number; g: number; b: number; a: number } | null,
    bg: Rgb,
    min: number,
  ) => boolean;
  parseHexColor: (hex: string) => Rgb | null;
  colorValueWithoutPriority: (declaration: string) => string;
};

/** Те же функции, что исполняются в предпросмотре. */
export function loadColorFromVarHelpers(): ColorFromVarHelpers {
  const load = new Function(
    `${COLOR_FROM_VAR_SOURCE}; return { selectorGroupTargetsTag, specifiedColorUsesVariable, isRealColorValue, resolveBackground, contrastRatio, contrastMeets, foregroundPassesContrast, parseHexColor, colorValueWithoutPriority };`,
  );
  return load() as ColorFromVarHelpers;
}
