import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { allLevels, worlds } from "@/content/expedition/worlds";
import { lessons } from "@/content/lessons/catalog";

// Решения берутся из самого каталога, поэтому новая глава попадает в проверку сама.
it("выгружает все уроки и уровни экспедиции", () => {
  const data = {
    lessons: lessons.map((l) => ({ slug: l.slug, title: l.title, reference: l.reference })),
    levels: worlds.flatMap((w) => w.levels.map((l) => ({ id: l.id, title: l.title, solution: l.solution }))),
  };
  expect(data.lessons.length).toBeGreaterThan(0);
  expect(data.levels).toHaveLength(allLevels.length);
  writeFileSync("e2e/.lessons.json", JSON.stringify(data));
});
