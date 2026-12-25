import { describe, expect, it } from "vitest";
import { parseMotivation, nextStreak, yesterdayKey, MOTIVATION_KEY } from "./store";
import { isReviewId, isWarmupProgressId } from "./ids";
import { guidingHint, editorGuidingHint } from "./hints";
import { EXPLICIT_WARMUPS } from "@/content/warmup/explicit";

describe("мотивация: разбор хранилища", () => {
  it("отбрасывает битый JSON, отрицательные числа и HTML в полях", () => {
    expect(parseMotivation("{не json").xp).toBe(0);
    const poisoned = parseMotivation(
      JSON.stringify({
        version: 1,
        xp: -12,
        streakCount: -3,
        lastActiveDate: "2026-12-20T18:00:00+03:00",
        warmupProgress: ["zagolovok", "<img src=x>", "unknown-lesson", "zagolovok:0"],
        reviewQueue: ["lesson:zagolovok", "ответ ребёнка", "<img src=x onerror=alert(1)>", "warmup:zagolovok:0"],
        history: ["2026-12-19", "2026-12-20"],
      }),
    );
    expect(poisoned.xp).toBe(0);
    expect(poisoned.streakCount).toBe(0);
    expect(poisoned.lastActiveDate).toBe("");
    expect(poisoned.warmupProgress).toEqual(["zagolovok", "zagolovok:0"]);
    expect(poisoned.reviewQueue).toEqual(["lesson:zagolovok", "warmup:zagolovok:0"]);
    expect(JSON.stringify(poisoned)).not.toContain("<img");
    expect(JSON.stringify(poisoned)).not.toContain("history");
  });

  it("принимает только известные id уроков и шагов", () => {
    expect(isWarmupProgressId("zagolovok")).toBe(true);
    expect(isWarmupProgressId("zagolovok:2")).toBe(true);
    expect(isWarmupProgressId("zagolovok:9")).toBe(false);
    expect(isReviewId("lesson:robot-start")).toBe(true);
    expect(isReviewId("warmup:cveta:1")).toBe(true);
    expect(isReviewId("print('hi')")).toBe(false);
  });

  it("серия растёт только на следующий календарный день", () => {
    expect(yesterdayKey("2026-03-01")).toBe("2026-02-28");
    expect(nextStreak("", 0, "2026-12-20")).toBe(1);
    expect(nextStreak("2026-12-20", 4, "2026-12-20")).toBe(4);
    expect(nextStreak("2026-12-19", 4, "2026-12-20")).toBe(5);
    expect(nextStreak("2026-12-17", 4, "2026-12-20")).toBe(1);
  });

  it("ключ хранилища с префиксом CodeQuest", () => {
    expect(MOTIVATION_KEY.startsWith("codequest:")).toBe(true);
  });
});

describe("наводящие подсказки", () => {
  const hints = EXPLICIT_WARMUPS.zagolovok!.steps[0]!.hints;

  it("три уровня без готового решения урока", () => {
    expect(guidingHint(hints, 1).level).toBe(1);
    expect(guidingHint(hints, 2).level).toBe(2);
    const third = guidingHint(hints, 5);
    expect(third.level).toBe(3);
    expect(third.analogous?.code).toBeTruthy();
    expect(third.analogous?.code).not.toContain("Мой кот Барсик");
  });

  it("подсказка редактора не раскрывает эталон", () => {
    const h = editorGuidingHint(3, ["На странице есть заголовок <h1>"], "Напиши <h1>Название</h1>");
    expect(h.level).toBe(3);
    expect(h.analogous?.code.includes("<h1>Мой сайт")).toBe(false);
    expect(h.text).toBe("Разбери похожий случай с другими словами — и допиши свой код.");
    expect(h.text).not.toContain("сама");
  });

  it("первая ошибка показывает firstFix", () => {
    const h = editorGuidingHint(1, ["У карточек скруглены углы"], "В правило .card добавь border-radius: 12px;");
    expect(h.level).toBe(1);
    expect(h.text).toContain("В правило .card добавь border-radius: 12px;");
    expect(h.text).not.toContain("Подумай, какой кусочек");
  });

  it("первая ошибка без firstFix не падает", () => {
    const h = editorGuidingHint(1, ["Проверка"], undefined);
    expect(h.level).toBe(1);
    expect(h.text.length).toBeGreaterThan(10);
    expect(h.text).not.toContain("Подумай, какой кусочек");
  });

  it("вторая ошибка остаётся на уровне 2", () => {
    const h = editorGuidingHint(2, ["Проверка"], "Исправь отступ");
    expect(h.level).toBe(2);
  });
});
