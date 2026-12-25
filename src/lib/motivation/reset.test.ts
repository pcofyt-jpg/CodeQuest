import { afterEach, describe, expect, it } from "vitest";
import { MOTIVATION_KEY, motivationStore, parseMotivation } from "./store";

function installMemoryStorage() {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
    configurable: true,
  });
  Object.defineProperty(globalThis, "localStorage", { value: localStorage, configurable: true });
  return data;
}

describe("жизненный цикл мотивации", () => {
  afterEach(() => {
    motivationStore.resetAll();
  });

  it("очередь повтора хранит только id и очищается после верного повтора", () => {
    installMemoryStorage();
    motivationStore.resetAll();
    motivationStore.markReview("warmup:zagolovok:0");
    motivationStore.markReview("ответ ребёнка");
    expect(motivationStore.getSnapshot().reviewQueue).toEqual(["warmup:zagolovok:0"]);
    motivationStore.clearReview("warmup:zagolovok:0");
    expect(motivationStore.getSnapshot().reviewQueue).toEqual([]);
  });

  it("сброс убирает все новые поля без остатка", () => {
    const data = installMemoryStorage();
    motivationStore.markWarmupStep("zagolovok", 0);
    motivationStore.markWarmupDone("zagolovok");
    motivationStore.markReview("lesson:zagolovok");
    motivationStore.markLessonPassed("zagolovok", false);
    motivationStore.resetAll();
    const parsed = parseMotivation(data.get(MOTIVATION_KEY) ?? null);
    expect(parsed).toEqual({
      version: 1,
      xp: 0,
      streakCount: 0,
      lastActiveDate: "",
      warmupProgress: [],
      reviewQueue: [],
    });
  });

  it("перенос из файла меняет XP и серию и не трогает разминки", () => {
    installMemoryStorage();
    motivationStore.resetAll();
    motivationStore.markWarmupDone("zagolovok");
    motivationStore.applyBackupMotivation({ xp: 80, streakCount: 4, lastActiveDate: "2026-12-21" });
    const snap = motivationStore.getSnapshot();
    expect(snap.xp).toBe(80);
    expect(snap.streakCount).toBe(4);
    expect(snap.lastActiveDate).toBe("2026-12-21");
    expect(snap.warmupProgress).toContain("zagolovok");
  });

  it("битый JSON в хранилище не роняет чтение", () => {
    const data = installMemoryStorage();
    data.set(MOTIVATION_KEY, "{сломан");
    motivationStore.resetAll();
    data.set(MOTIVATION_KEY, "{сломан");
    // повторное чтение после сброса кэша
    expect(parseMotivation("{сломан").xp).toBe(0);
  });
});
