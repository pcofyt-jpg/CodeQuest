import { describe, expect, it } from "vitest";
import { getLesson } from "@/content/lessons/catalog";
import { worlds } from "@/content/expedition/worlds";
import { courses } from "@/content/courses";
import { runSourceCheck } from "@/lib/checks/sourceChecks";
import { countLines, meetsMust } from "@/lib/expedition/evaluate";
import { isLevelOpen, isWorldOpen } from "@/lib/expedition/store";
import { buildPreviewDocument } from "@/lib/preview/buildDocument";
import type { Check, ProjectFiles } from "@/content/lessons/types";

const js = (code: string): ProjectFiles => ({ html: "", css: "", js: code });
const py = (code: string): ProjectFiles => ({ html: "", css: "", js: "", py: code });
const source = (slug: string, file: "js" | "py", code: string) => {
  const lesson = getLesson(slug)!;
  return lesson.checks
    .filter((c): c is Extract<Check, { kind: "source" }> => c.kind === "source" && c.file === file)
    .every((c) => runSourceCheck(c, file === "js" ? js(code) : py(code)));
};

describe("методист: задачник и экзамены", () => {
  it("zj-pult заменил музыкальную задачу", () => {
    expect(getLesson("zj-pianino")).toBeUndefined();
    expect(getLesson("zj-pult")?.title).toBe("Пульт для робота");
  });

  it("zadachnik-3 ждёт и игры в движении, и списки", () => {
    const course = courses.find((c) => c.id === "zadachnik-3")!;
    expect(course.requires).toBe("igry-dvizhenie");
    expect(course.requiresAll).toEqual(["js-spiski"]);
  });

  it("zj-turnir принимает один return и одну переменную", () => {
    const one = `function leader(list) {\n  let name = "ничья";\n  if (list[0] > list[1]) name = "Лисы";\n  else if (list[1] > list[0]) name = "Совы";\n  return name;\n}\nleaderText.textContent = leader(scores);\n`;
    expect(source("zj-turnir", "js", one)).toBe(true);
  });

  it("zj-lyubimyj-cvet принимает null !== saved и saved != null", () => {
    expect(source("zj-lyubimyj-cvet", "js", `const saved = localStorage.getItem("color");\nif (null !== saved) {}\n`)).toBe(true);
    expect(source("zj-lyubimyj-cvet", "js", `const saved = localStorage.getItem("color");\nif (saved != null) {}\n`)).toBe(true);
    expect(getLesson("zj-lyubimyj-cvet")!.checks.some((c) => c.kind === "scenario" && c.storage && Object.keys(c.storage).length === 0)).toBe(true);
  });

  it("zp-dnevnik-chteniya принимает average((pages)) и не верит строке", () => {
    expect(source("zp-dnevnik-chteniya", "py", `def average(numbers):\n    return 0\nprint("В среднем:", average((pages)))\n`)).toBe(true);
    expect(getLesson("zp-dnevnik-chteniya")!.checks.some((c) => c.kind === "pyFn")).toBe(true);
  });

  it("zp-otvet ссылается на чат-бот, а не на отзывы", () => {
    expect(getLesson("zp-otvet")!.explanation.join(" ")).toContain("чат-бот");
    expect(getLesson("zp-otvet")!.explanation.join(" ")).not.toContain("отзыв");
    expect(getLesson("py-chat-bot")!.explanation.join(" ")).toContain("strip");
  });

  it("экзамены проверяют вызов функции, разные разделы, src и крайние шаги", () => {
    expect(getLesson("ekzamen-knigi")!.checks.some((c) => c.kind === "jsFn" && c.name === "countThick")).toBe(true);
    const page = getLesson("ekzamen-stranica")!.checks;
    expect(page.some((c) => c.kind === "anchorsResolve" && c.distinct && c.sections)).toBe(true);
    expect(page.some((c) => c.kind === "count" && c.selector.includes("img[src]"))).toBe(true);
    const steps = getLesson("ekzamen-shagi")!.checks.filter((c) => c.kind === "scenario");
    expect(steps.some((c) => c.kind === "scenario" && c.steps.some((s) => "type" in s && s.type.value === "0"))).toBe(true);
    expect(steps.some((c) => c.kind === "scenario" && c.steps.some((s) => "expect" in s && s.expect.equals === "11000"))).toBe(true);
  });
});

describe("методист: экспедиция", () => {
  it("первый мир открывается после robot-marshrut", () => {
    expect(worlds[0]!.requires).toBe("robot-marshrut");
    expect(isWorldOpen(worlds[0]!, [])).toBe(false);
    expect(isWorldOpen(worlds[0]!, ["robot-marshrut"])).toBe(true);
  });

  it("mosty-3 ждёт урок про два параметра", () => {
    const world = worlds[3]!;
    expect(world.levels[2]!.requiresLesson).toBe("py-dva-parametra");
    expect(isLevelOpen(world, 2, ["py-parametr"], { "mosty-2": 1 })).toBe(false);
    expect(isLevelOpen(world, 2, ["py-parametr", "py-dva-parametra"], { "mosty-2": 1 })).toBe(true);
  });

  it("точка с запятой не уменьшает число строк", () => {
    expect(countLines("robot.right(); robot.up(); robot.right()")).toBe(3);
  });

  it("на первых уровнях миров обязательна своя конструкция", () => {
    expect(meetsMust("robot.right(4)\n", worlds[0]!.levels[0]!)).toBe(true);
    expect(meetsMust("robot.right()\nrobot.right()\n", worlds[0]!.levels[0]!)).toBe(false);
    expect(meetsMust("for i in range(5):\n    robot.right()\n", worlds[1]!.levels[0]!)).toBe(true);
    expect(meetsMust("robot.right(); robot.up()\n", worlds[1]!.levels[0]!)).toBe(false);
    expect(meetsMust("while robot.can_right():\n    robot.right()\n", worlds[2]!.levels[0]!)).toBe(true);
    expect(meetsMust("def most():\n    robot.up(2)\n", worlds[3]!.levels[0]!)).toBe(true);
    expect(meetsMust("for i in range(3):\n    robot.up(2)\n", worlds[3]!.levels[0]!)).toBe(false);
  });
});

describe("уроки с проверкой функции можно пройти", () => {
  it("проверочный скрипт не вызывает eval: политика фрейма его запрещает", () => {
    const { html } = buildPreviewDocument({ html: "<p>1</p>", css: "", js: "" }, { token: "t", checks: [] });
    expect(html).not.toMatch(/\beval\b\s*\)?\s*\(/);
  });
  it("у пульта счётчик проверяется первым, пока страница свежая", () => {
    const first = getLesson("zj-pult")!.checks[0]!;
    expect(JSON.stringify(first)).toContain("#count");
  });
});
