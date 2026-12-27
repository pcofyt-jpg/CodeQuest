import { describe, expect, it } from "vitest";
import { getLesson, lessons } from "@/content/lessons/catalog";
import { assemble, buildPieces, foldRows, sameLine, sameOrder } from "./pieces";
import { lessonStarter } from "./projectFlow";

const refs = Object.fromEntries(lessons.map((l) => [l.slug, l.reference]));
const model = (slug: string) => buildPieces(getLesson(slug)!, lessonStarter(lessons, lessons.findIndex((l) => l.slug === slug), refs));

describe("«Собери из кусочков»", () => {
  it("кусочки в правильном порядке дают ровно пример урока", () => {
    let count = 0;
    for (const l of lessons) {
      const m = model(l.slug);
      if (!m) continue;
      count++;
      const right = m.pieces.map((_, i) => i);
      expect(assemble(l, m, right)[m.file]!.trimEnd(), l.slug).toBe(l.reference[m.file]!.trimEnd());
      expect(sameOrder(m, right), l.slug).toBe(true);
      expect(m.order, l.slug).not.toEqual(right);
      expect(m.pieces.length, l.slug).toBeLessThanOrEqual(9);
      if (m.typed) expect(m.pieces[m.typed.piece]!.split("\n")[m.typed.line], l.slug).toBe(m.typed.text);
    }
    expect(count).toBeGreaterThan(110); // защита от случайной потери помощи
  });

  it("на экзаменах помощи нет", () => {
    for (const slug of ["ekzamen-stranica", "ekzamen-shagi", "ekzamen-knigi", "py-ekzamen"]) expect(model(slug), slug).toBeNull();
  });

  it("строку сравнивает без придирок к пробелам, кавычкам и точке с запятой", () => {
    expect(sameLine('note.textContent = "До";', "note.textContent='До'")).toBe(true);
    expect(sameLine("let count = 0;", "let count = 1;")).toBe(false);
    expect(sameLine("let count = 0;", "  ")).toBe(false);
  });

  it("длинные участки готового кода сворачиваются", () => {
    const given = Array.from({ length: 8 }, (_, i) => ({ kind: "given" as const, text: String(i) }));
    const shown = foldRows([...given, { kind: "slot", slot: 0 }]);
    expect(shown[0]).toEqual({ kind: "fold", count: 6 });
    expect(shown).toHaveLength(4);
  });
});
