import { describe, expect, it } from "vitest";
import { courseLessons, getLesson } from "@/content/lessons/catalog";
import { EMPTY_PROGRESS, type ProgressData } from "@/lib/progress/store";
import { parseHard } from "@/lib/lessons/hard";
import { buildReport, reportText } from "./build";

const files = { html: "СЕКРЕТНЫЙ КОД", css: "", js: "" };
const start = courseLessons("pervyj-sajt").map((l) => l.slug);
const progress: ProgressData = {
  ...EMPTY_PROGRESS,
  completed: ["kak-ustroen-sajt", ...start],
  results: Object.fromEntries(start.map((s, i) => [s, { files, savedAt: i + 1 }])),
  quiz: { [start[0]!]: { correct: 1, total: 3 }, [start[1]!]: { correct: 3, total: 3 } },
};

describe("«Показать взрослому»", () => {
  const r = buildReport(progress, ["robot-start", start[2]!, "net-takogo"]);

  it("считает пройденное, трудное и повторение", () => {
    expect(r.done).toBe(start.length + 1);
    expect(r.skipped).toBe(1);
    expect(r.hardOpen).toEqual([getLesson("robot-start")!.title]);
    expect(r.hardPassed).toEqual([getLesson(start[2]!)!.title]);
    expect(r.weakQuiz).toEqual([getLesson(start[0]!)!.title]);
    expect(r.last?.title).toBe(getLesson(start.at(-1)!)!.title);
    expect(r.skills.length).toBeGreaterThan(0);
  });

  it("в тексте нет кода ребёнка", () => {
    const text = reportText(r, "27 декабря 2026");
    expect(text).toContain("Пройдено уроков: 12 из");
    expect(text).not.toContain("СЕКРЕТНЫЙ");
  });

  it("пустой прогресс не ломает сводку", () => {
    const empty = buildReport(EMPTY_PROGRESS, []);
    expect(empty.done).toBe(0);
    expect(empty.last).toBeNull();
  });
});

describe("список «Было трудно»", () => {
  it("принимает только адреса уроков", () => {
    expect(parseHard(JSON.stringify({ version: 1, slugs: ["cveta", "cveta", "Имя Фамилия", 5] }))).toEqual(["cveta"]);
    expect(parseHard("{сломан")).toEqual([]);
    expect(parseHard(null)).toEqual([]);
  });
});
