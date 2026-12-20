import { describe, expect, it } from "vitest";
import { lessons } from "@/content/lessons/catalog";
import { allWarmups, getWarmup } from "./catalog";

describe("разминка CQ-053", () => {
  it("есть у каждого урока HTML, CSS, JS и Python: 2–3 шага", () => {
    expect(allWarmups()).toHaveLength(lessons.length);
    for (const lesson of lessons) {
      const pack = getWarmup(lesson.slug)!;
      expect(pack.steps.length, lesson.slug).toBeGreaterThanOrEqual(2);
      expect(pack.steps.length, lesson.slug).toBeLessThanOrEqual(3);
      expect(pack.steps[0]!.kind, lesson.slug).toBe("predict");
      const predict = pack.steps[0]!;
      if (predict.kind === "predict") {
        expect(predict.idea.length).toBeGreaterThanOrEqual(2);
        expect(predict.idea.length).toBeLessThanOrEqual(3);
        expect(predict.options.length).toBeGreaterThanOrEqual(3);
        expect(predict.options.length).toBeLessThanOrEqual(4);
        expect(predict.correct).toBeGreaterThanOrEqual(0);
        expect(predict.correct).toBeLessThan(predict.options.length);
      }
    }
  });

  it("покрывает HTML, CSS, JavaScript и Python", () => {
    expect(getWarmup("zagolovok")?.steps.length).toBeGreaterThanOrEqual(2);
    expect(getWarmup("cveta")?.steps.length).toBeGreaterThanOrEqual(2);
    expect(getWarmup("naiti-element")?.steps.length).toBeGreaterThanOrEqual(2);
    expect(getWarmup("robot-start")?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("не копирует эталон редактора дословно", () => {
    for (const lesson of lessons) {
      const ref = `${lesson.reference.html}\n${lesson.reference.css}\n${lesson.reference.js}\n${lesson.reference.py ?? ""}`.replace(/\s+/g, " ");
      for (const step of getWarmup(lesson.slug)!.steps) {
        const blob =
          step.kind === "predict"
            ? step.code
            : step.kind === "order"
              ? step.lines.join(" ")
              : step.kind === "chips"
                ? step.chips.join("")
                : step.kind === "broken"
                  ? step.lines.join(" ")
                  : `${step.before}${step.answers[0] ?? ""}${step.after}`;
        const compact = blob.replace(/\s+/g, " ").trim();
        if (compact.length > 24) expect(ref.includes(compact), `${lesson.slug} ${step.id}`).toBe(false);
      }
    }
  });
});
