import { describe, expect, it } from "vitest";
import { lessons } from "./catalog";
import { APPROVED_EXAMPLE_SLUGS, isExampleApproved } from "./approvedExamples";
import { glossary } from "@/content/glossary";

const lesson = (slug: string) => lessons.find((l) => l.slug === slug)!;

describe("CQ-021: признак утверждённого примера", () => {
  it("стоит на всех 146 уроках каталога и ни на чём больше", () => {
    expect(lessons).toHaveLength(146);
    expect(new Set(APPROVED_EXAMPLE_SLUGS)).toEqual(new Set(lessons.map((l) => l.slug)));
    expect(isExampleApproved("net-takogo-uroka")).toBe(false);
  });
});

describe("тексты CQ-037 и проверок цвета", () => {
  it("pro-peremennye: проверка 3 и шаг 3 дословно", () => {
    const l = lesson("pro-peremennye");
    const check = l.checks[2]!;
    expect(check.kind).toBe("colorFromVar");
    if (check.kind !== "colorFromVar") return;
    expect(check.message).toBe("Заголовок берёт тёмный цвет из --accent");
    expect(check.message).toHaveLength(39);
    expect(check.fix).toBe(
      "Проверь, что в :root у --accent тёмный цвет, например #c74d38. Потом в CSS у h1 напиши color: var(--accent);",
    );
    expect(check.minContrast).toBe(3);
    expect(check.minContrastCompare).toBe("unrounded");
    expect(check.allowFallback).toBe(false);
    expect(l.steps[2]).toBe("Попробуй поставить у --accent в :root другой тёмный цвет, например #c74d38. Перекрасится всё сразу.");
    expect(l.checks[0]!.fix).toBe("Напиши :root { --accent: #7666ca; }");
    expect(l.checks[1]!.fix).toBe("Замени три #7666ca на var(--accent).");
    expect(l.reference.css).toContain("--accent: #7666ca;");
    expect(l.reference.css).not.toContain("#8f7cf5");
  });

  it("z1-cveta принимает и tomato, и firebrick", () => {
    const check = lesson("z1-cveta").checks[1]!;
    expect(check.kind).toBe("styleIs");
    if (check.kind !== "styleIs") return;
    expect(check.values).toEqual(["rgb(255, 99, 71)", "rgb(178, 34, 34)"]);
    expect(check.message).toBe("Заголовок firebrick");
    expect(lesson("z1-cveta").goal).toContain("firebrick");
    expect(lesson("z1-cveta").reference.css).toContain("color: firebrick;");
  });

  it("najdi-vse-oshibki принимает старый сиреневый и slateblue", () => {
    const check = lesson("najdi-vse-oshibki").checks[2]!;
    expect(check.kind).toBe("styleIs");
    if (check.kind !== "styleIs") return;
    expect(check.values).toEqual(["rgb(143, 124, 245)", "rgb(106, 90, 205)"]);
    expect(check.message).toBe("Заголовок сиреневый");
    expect(lesson("najdi-vse-oshibki").reference.css).toContain("color: slateblue;");
  });

  it("термин css-var показывает #7666ca", () => {
    const term = glossary.find((t) => t.id === "css-var")!;
    expect(term.what).toContain("#7666ca");
    expect(term.example).toContain("#7666ca");
    expect(term.what).not.toContain("#8f7cf5");
    expect(term.introducedIn).toBe("pro-peremennye");
  });
});
