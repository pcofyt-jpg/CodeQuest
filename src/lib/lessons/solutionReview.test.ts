import { describe, expect, it } from "vitest";
import { lessons } from "@/content/lessons/catalog";
import type { Lesson, ProjectFiles } from "@/content/lessons/types";
import { lessonCheckpoint } from "./projectFlow";
import {
  FILE_NAMES,
  PLUS_HINT,
  PROJECT_REVIEW_SLUGS,
  UNCHANGED_FILES_PREFIX,
  VARIANT_PHRASE,
  buildReview,
  isProjectReviewLesson,
} from "./solutionReview";

const bySlug = (slug: string) => lessons.find((l) => l.slug === slug)!;
const empty: ProjectFiles = { html: "", css: "", js: "" };

describe("разбор решения", () => {
  it("урок 1: пустой js не показан, неизменённый css назван", () => {
    const lesson = bySlug("kak-ustroen-sajt");
    const current: ProjectFiles = {
      html: "<h1>Моё</h1>\n<p>Это моя первая страница.</p>\n",
      css: lesson.reference.css,
      js: "console.log(1)\n",
    };
    const review = buildReview(lesson, current, current)!;
    expect(review.files.map((f) => f.file)).toEqual(["html"]);
    expect(review.files[0]!.lines.some((l) => l.plus && l.text.includes("<h1>"))).toBe(true);
    expect(review.unchangedLine).toBe(`${UNCHANGED_FILES_PREFIX}${FILE_NAMES.css}.`);
    expect(review.phrase).toBeNull();
    expect(review.because).toEqual(lesson.learned);
  });

  it("oshibka: плюс ровно у двух исправленных строк", () => {
    const lesson = bySlug("oshibka");
    if (lesson.track !== "practice") throw new Error("oshibka");
    const review = buildReview(lesson, lesson.starter, lesson.starter)!;
    const plus = review.files.flatMap((f) => f.lines.filter((l) => l.plus).map((l) => l.text));
    expect(plus).toEqual([
      'const button = document.querySelector("#start-button");',
      'button.addEventListener("click", function () {',
    ]);
    expect(review.files.map((f) => f.file)).toEqual(["js"]);
    expect(review.unchangedLine).toBe(`${UNCHANGED_FILES_PREFIX}html.`);
    expect(review.phrase).toBeNull();
  });

  it("фраза редактора есть у 16 проектных уроков и только у них", () => {
    expect(PROJECT_REVIEW_SLUGS).toHaveLength(16);
    for (const slug of PROJECT_REVIEW_SLUGS) {
      expect(buildReview(bySlug(slug), empty, empty)!.phrase, slug).toBe(VARIANT_PHRASE);
      expect(isProjectReviewLesson(slug)).toBe(true);
    }
    for (const slug of ["kak-ustroen-sajt", "zagolovok", "oshibka", "svoya-versiya"]) {
      expect(buildReview(bySlug(slug), empty, empty)!.phrase).toBeNull();
    }
  });

  it("текст «Не копируй» остаётся прежним", () => {
    expect(PLUS_HINT).toContain("Не копируй");
  });

  it("заполненное «Почему так» заменяет итог, пустой список — нет", () => {
    const lesson = bySlug("kak-ustroen-sajt");
    const withWhy = { ...lesson, why: ["Потому что тег h1 — заголовок."] } as Lesson;
    expect(buildReview(withWhy, empty, empty)!.because).toEqual(["Потому что тег h1 — заголовок."]);
    expect(buildReview(withWhy, empty, empty)!.becauseIsLearned).toBe(false);
    const emptyWhy = { ...lesson, why: ["  ", ""] } as Lesson;
    expect(buildReview(emptyWhy, empty, empty)!.because).toEqual(lesson.learned);
  });

  it("kartochka: плюс только у строк карточки", () => {
    const index = lessons.findIndex((l) => l.slug === "kartochka");
    const lesson = lessons[index]!;
    const start = lessonCheckpoint(lessons, index)!;
    const child: ProjectFiles = {
      html: "<h1>Динозавры</h1>\n<p>Они огромные.</p>\n",
      css: "body {\n  background-color: lavender;\n  color: #1b2440;\n}\n\nh1 {\n  color: rebeccapurple;\n}\n",
      js: "",
    };
    const plus = buildReview(lesson, child, start)!.files.flatMap((f) => f.lines.filter((l) => l.plus).map((l) => l.text));
    expect(plus).toEqual([
      '<div class="card">',
      "  <h2>Чем занимается Барсик</h2>",
      "  <p>Спит, ест и смотрит в окно на птиц.</p>",
      "</div>",
      ".card {",
      "  background-color: white;",
      "  padding: 20px;",
      "  border-radius: 16px;",
    ]);
    expect(plus.some((l) => l.includes("<h1>") || l.includes("rebeccapurple"))).toBe(false);
  });
});
