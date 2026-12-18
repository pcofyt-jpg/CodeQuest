import { describe, expect, it } from "vitest";
import { COLOR_FROM_VAR_DOM_SOURCE, COLOR_FROM_VAR_SOURCE, loadColorFromVarHelpers } from "./colorFromVar";

const h = loadColorFromVarHelpers();

describe("colorFromVar: селектор, h1 — последний элемент и именно тег", () => {
  const yes = ["h1", "h1, p", "h1, h2", ".card h1", "h1.title", "H1", "h1:hover", "div > h1"];
  const no = ["h1 span", "h1 + p", ".h1", "#h1", "[h1]", "span.h1", "p", ".card"];

  it.each(yes)("%s засчитывается", (selector) => {
    expect(h.selectorGroupTargetsTag(selector, "h1")).toBe(true);
  });

  it.each(no)("%s не засчитывается", (selector) => {
    expect(h.selectorGroupTargetsTag(selector, "h1")).toBe(false);
  });
});

describe("colorFromVar: var() без запасного значения", () => {
  it("var(--accent), пробелы и верхний регистр", () => {
    expect(h.specifiedColorUsesVariable("var(--accent)", "--accent", false)).toBe(true);
    expect(h.specifiedColorUsesVariable("var( --accent )", "--accent", false)).toBe(true);
    expect(h.specifiedColorUsesVariable("VAR(--ACCENT)", "--accent", false)).toBe(true);
  });

  it("запасное значение и чужая переменная не проходят", () => {
    expect(h.specifiedColorUsesVariable("var(--accent, red)", "--accent", false)).toBe(false);
    expect(h.specifiedColorUsesVariable("var(--other)", "--accent", false)).toBe(false);
    expect(h.specifiedColorUsesVariable("#7666ca", "--accent", false)).toBe(false);
  });

  it("и '!important', и '! important' оставляют color: var(--accent)", () => {
    for (const raw of ["var(--accent) !important", "var(--accent) ! important", "var(--accent)!important", "var(--accent) ! important;"]) {
      const value = h.colorValueWithoutPriority(raw);
      expect(value).toBe("var(--accent)");
      expect(h.specifiedColorUsesVariable(value, "--accent", false)).toBe(true);
    }
  });
});

describe("colorFromVar: контраст без округления и несчитываемый фон", () => {
  it("#959595 на белом ниже 3:1, а округление до сотых дало бы 3.00", () => {
    const fg = h.parseHexColor("#959595");
    expect(fg).not.toBeNull();
    const ratio = h.contrastRatio(fg!, { r: 255, g: 255, b: 255 });
    expect(ratio).toBeLessThan(3);
    expect(ratio).toBeGreaterThan(2.99);
    expect(Math.round(ratio * 100) / 100).toBe(3);
    expect(h.contrastMeets(ratio, 3)).toBe(false);
    expect(h.contrastMeets(3, 3)).toBe(true);
  });

  it("tomato не проходит 3:1, #7666ca и #c74d38 проходят", () => {
    const onWhite = (hex: string) => h.contrastRatio(h.parseHexColor(hex)!, { r: 255, g: 255, b: 255 });
    expect(onWhite("#ff6347")).toBeLessThan(3);
    expect(h.contrastMeets(onWhite("#7666ca"), 3)).toBe(true);
    expect(h.contrastMeets(onWhite("#8f7cf5"), 3)).toBe(true);
    expect(h.contrastMeets(onWhite("#c74d38"), 3)).toBe(true);
    expect(h.contrastMeets(onWhite("#ffe680"), 3)).toBe(false);
    expect(onWhite("#7666ca")).toBeGreaterThan(4.5);
    expect(onWhite("#c74d38")).toBeGreaterThan(4.5);
  });

  it("градиент и картинка пропускают контраст, непрозрачный фон считается", () => {
    expect(h.resolveBackground([{ image: "linear-gradient(white, lavender)", color: { r: 0, g: 0, b: 0, a: 0 } }]).kind).toBe("skip");
    expect(h.resolveBackground([{ image: 'url("kartinki/kot.svg")', color: null }]).kind).toBe("skip");
    const solid = h.resolveBackground([{ image: "none", color: { r: 230, g: 230, b: 250, a: 1 } }]);
    expect(solid).toEqual({ kind: "color", r: 230, g: 230, b: 250 });
  });

  it("transparent и альфа меньше 1 не проходят, непрозрачный #7666ca проходит", () => {
    const white = { r: 255, g: 255, b: 255 };
    const purple = { r: 118, g: 102, b: 202 };
    expect(h.foregroundPassesContrast({ ...purple, a: 1 }, white, 3)).toBe(true);
    expect(h.foregroundPassesContrast({ ...purple, a: 0.5 }, white, 3)).toBe(false);
    expect(h.foregroundPassesContrast({ r: 0, g: 0, b: 0, a: 0 }, white, 3)).toBe(false);
    expect(h.foregroundPassesContrast(null, white, 3)).toBe(false);
  });

  it("полупрозрачный фон смешивается с белым", () => {
    const mixed = h.resolveBackground([{ image: "none", color: { r: 0, g: 0, b: 0, a: 0.5 } }]);
    expect(mixed.kind).toBe("color");
    if (mixed.kind === "color") expect(mixed.r).toBeCloseTo(127.5, 5);
  });
});

describe("colorFromVar: скрипт предпросмотра", () => {
  it("сравнивает контраст без округления", () => {
    expect(COLOR_FROM_VAR_SOURCE).toContain("function contrastMeets");
    expect(COLOR_FROM_VAR_SOURCE).not.toContain("toFixed");
    expect(COLOR_FROM_VAR_DOM_SOURCE).toContain("function runColorFromVar");
    expect(COLOR_FROM_VAR_DOM_SOURCE).toContain("foregroundPassesContrast");
    expect(COLOR_FROM_VAR_SOURCE).toContain("!(fg.a >= 1)");
    expect(COLOR_FROM_VAR_DOM_SOURCE).toContain("uncomputableBackground");
  });
});
