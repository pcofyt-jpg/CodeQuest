import { describe, expect, it } from "vitest";
import { bigCourseLessons } from "@/lib/courses/progressView";
import { pickRecall } from "./recall";

const path = bigCourseLessons("python");
const slugs = path.map((l) => l.slug);

describe("«Вспомни»", () => {
  it("стоит примерно в каждом третьем уроке и берёт только давно пройденное", () => {
    let count = 0;
    path.forEach((l, i) => {
      const item = pickRecall(path, l.slug, slugs.slice(0, i), []);
      if (!item) return;
      count++;
      const from = path.findIndex((x) => item.caption.includes(`«${x.title}»`));
      expect(i - from, l.slug).toBeGreaterThanOrEqual(4);
      expect(item.exercise.kind).not.toBe("type");
    });
    expect(count).toBeGreaterThanOrEqual(15);
    expect(count).toBeLessThanOrEqual(21);
  });

  it("сначала возвращает трудное, а непройденное не показывает", () => {
    const at = 12;
    const item = pickRecall(path, slugs[at]!, slugs.slice(0, at), [slugs[5]!]);
    expect(item?.caption).toContain(path[5]!.title);
    expect(pickRecall(path, slugs[at]!, [], [])).toBeNull();
  });
});
