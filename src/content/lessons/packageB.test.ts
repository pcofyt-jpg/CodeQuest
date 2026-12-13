import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lessons } from "./catalog";
import references from "./references.json";
import type { Check, Lesson } from "./types";

/** Пакет Б: 28 эталонов из all.json. pro-forma и pro-final остаются в CQ-027. */
const PACKAGE_B = [
  "kak-ustroen-sajt",
  "cveta",
  "kartochka",
  "naiti-element",
  "knopka",
  "dizajn",
  "schetchik",
  "svoya-versiya",
  "moj-proekt",
  "odin-main",
  "najdi-vse-oshibki",
  "z1-cveta",
  "z1-kartochka",
  "centr",
  "telefon",
  "po-obrazcu",
  "o-menyu-kafe",
  "o-pitomec",
  "o-landing",
  "py-ugadaj",
  "kiber-perebor",
  "kiber-kvest",
  "kliker-tajmer",
  "ugadaj-popytki",
  "svoya-igra",
  "pro-poziciya",
  "pro-sticky",
  "pro-peremennye",
] as const;

type Files = { html?: string; css?: string; js?: string; py?: string };
type TextChange = { field?: string; text?: unknown };
type AllLesson = { reference: Files; lessonTextChange?: TextChange | TextChange[] | null };

const all = JSON.parse(readFileSync(new URL("../../../etalony/all.json", import.meta.url), "utf8")) as {
  lessons: Record<string, AllLesson>;
};

const lesson = (slug: string): Lesson => {
  const found = lessons.find((item) => item.slug === slug);
  if (!found) throw new Error(slug);
  return found;
};

const textChange = (slug: string, field: string): string => {
  const raw = all.lessons[slug]?.lessonTextChange;
  const items = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const hit = items.find((item) => item.field === field);
  if (!hit || typeof hit.text !== "string") throw new Error(`${slug} ${field}`);
  return hit.text;
};

const fixOf = (check: Check): string => ("fix" in check ? check.fix : "");

const starterOf = (item: Lesson): NonNullable<Lesson["starter"]> => {
  if (!item.starter) throw new Error(item.slug);
  return item.starter;
};

describe("пакет Б: эталоны совпадают с etalony/all.json", () => {
  it.each(PACKAGE_B)("%s", (slug) => {
    const want = all.lessons[slug]!.reference;
    const got = references[slug as keyof typeof references] as Files;
    for (const key of ["html", "css", "js", "py"] as const) {
      expect(got[key] ?? "").toBe(want[key] ?? "");
    }
  });

  it("pro-forma и pro-final не подменяются эталоном из all.json", () => {
    for (const slug of ["pro-forma", "pro-final"] as const) {
      const want = all.lessons[slug]!.reference;
      const got = references[slug];
      const same = (["html", "css", "js"] as const).every((key) => (got[key] ?? "") === (want[key] ?? ""));
      expect(same).toBe(false);
    }
  });
});

describe("пакет Б: lessonTextChange дословно, кроме шага 3 и проверки 3 pro-peremennye", () => {
  it("семь текстовых правок на месте", () => {
    expect(lesson("cveta").hints[2]).toBe(textChange("cveta", "hints[2]"));
    expect(fixOf(lesson("cveta").checks[1]!)).toBe(textChange("cveta", "checks[1].fix"));

    const own = lesson("svoya-versiya");
    expect(own.steps[1]).toBe(textChange("svoya-versiya", "steps[1]"));
    expect(starterOf(own).js).toContain("Венера поворачивается вокруг себя дольше, чем облетает Солнце.");
    expect(starterOf(own).js).not.toContain("На Венере сутки длиннее, чем год.");
    expect(fixOf(own.checks[2]!)).toBe(textChange("svoya-versiya", "checks[2].fix"));

    expect(starterOf(lesson("odin-main")).css).toContain("color: #707070;");
    expect(starterOf(lesson("odin-main")).css).not.toContain("color: gray;");

    expect(starterOf(lesson("najdi-vse-oshibki")).css).toBe(textChange("najdi-vse-oshibki", "starter.css"));

    expect(lesson("centr").steps[1]).toBe(textChange("centr", "steps[1]"));
    expect(lesson("kiber-paroli").explanation[3]).toBe(textChange("kiber-paroli", "explanation"));
    expect(starterOf(lesson("pro-poziciya")).css).toContain("background-color: #cf4444;");
    expect(starterOf(lesson("pro-poziciya")).css).not.toContain("#fa5252");
    const telefon = lesson("telefon");
    const addition = telefon.track === "project" ? telefon.additions?.css : undefined;
    expect(addition).toBe(textChange("telefon", "additions.css"));
  });

  it("шаг 3 и проверка 3 pro-peremennye остаются из части D, не из all.json", () => {
    const lesson3 = lesson("pro-peremennye");
    const fromTask =
      "Попробуй поставить у --accent в :root другой тёмный цвет, например #c74d38. Перекрасится всё сразу.";
    expect(lesson3.steps[2]).toBe(fromTask);
    expect(lesson3.steps[2]).not.toBe(textChange("pro-peremennye", "steps[2]"));
    const check = lesson3.checks[2]!;
    expect(check.kind).toBe("colorFromVar");
    if (check.kind === "colorFromVar") {
      expect(check.message).toBe("Заголовок берёт тёмный цвет из --accent");
      const raw = all.lessons["pro-peremennye"]?.lessonTextChange;
      const items = Array.isArray(raw) ? raw : [];
      const fromAll = items.find((item) => item.field === "checks[2]")?.text;
      const allMessage = typeof fromAll === "object" && fromAll && "message" in fromAll ? String(fromAll.message) : "";
      expect(check.message).not.toBe(allMessage);
    }
  });
});
