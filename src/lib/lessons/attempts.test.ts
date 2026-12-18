import { describe, expect, it } from "vitest";
import { attemptsStore, REVIEW_AFTER_FAILS } from "./attempts";
import type { ProjectFiles } from "@/content/lessons/types";

const files = (html: string): ProjectFiles => ({ html, css: "h1 { color: #c74d38; }", js: "" });

describe("счётчик разбора", () => {
  it("пять проверок стартового кода без правок не копят неудачи", () => {
    const slug = "t-starter";
    const start = files("<h1>Привет!</h1>");
    attemptsStore.begin(slug, start);
    for (let i = 0; i < 5; i++) attemptsStore.noteCheck(slug, start, false);
    expect(attemptsStore.get(slug)).toBe(0);
    attemptsStore.clear(slug);
  });

  it("неудача считается только после правки, повтор без правки не сбрасывает счётчик", () => {
    const slug = "t-edit";
    attemptsStore.begin(slug, files("a"));
    for (const html of ["b", "c", "d", "e"]) attemptsStore.noteCheck(slug, files(html), false);
    expect(attemptsStore.get(slug)).toBe(4);
    attemptsStore.noteCheck(slug, files("e"), false);
    attemptsStore.noteCheck(slug, files("f"), false);
    expect(attemptsStore.get(slug)).toBe(REVIEW_AFTER_FAILS);
    attemptsStore.clear(slug);
  });

  it("изменил и вернул как было — не неудача", () => {
    const slug = "t-revert";
    const start = files("a");
    attemptsStore.begin(slug, start);
    attemptsStore.noteCheck(slug, start, false);
    expect(attemptsStore.get(slug)).toBe(0);
    attemptsStore.clear(slug);
  });

  it("«Начать урок заново» снова разрешает разбор у завершённого урока, успех — нет", () => {
    const slug = "t-restart";
    attemptsStore.begin(slug, files("a"));
    expect(attemptsStore.allowsReviewDespiteComplete(slug)).toBe(false);
    attemptsStore.restart(slug, files("a"));
    expect(attemptsStore.allowsReviewDespiteComplete(slug)).toBe(true);
    attemptsStore.noteCheck(slug, files("b"), false);
    expect(attemptsStore.allowsReviewDespiteComplete(slug)).toBe(true);
    attemptsStore.noteCheck(slug, files("c"), true);
    expect(attemptsStore.get(slug)).toBe(0);
    expect(attemptsStore.allowsReviewDespiteComplete(slug)).toBe(false);
    attemptsStore.clear(slug);
  });
});
