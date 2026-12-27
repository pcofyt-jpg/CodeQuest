import { beforeAll, describe, expect, it } from "vitest";
import { loadPyodide, type PyodideInterface } from "pyodide";
import { PYTHON_PRELUDE, MAX_ROBOT_STEPS, MAX_TRACE_STEPS, runCall, type PyRunResult, type RobotLevel } from "./prelude";
import { evaluatePythonChecks } from "./checks";
import { explainPyError, suggestPyName } from "./explain";
import { worlds } from "@/content/expedition/worlds";
import { evaluateLevel } from "@/lib/expedition/evaluate";
import { courseLessons, getLesson } from "@/content/lessons/catalog";
import { runSourceCheck } from "@/lib/checks/sourceChecks";
import type { Check, ProjectFiles } from "@/content/lessons/types";

/** Тот же запуск, что в браузере, только Pyodide — в Node. */
let pyo: PyodideInterface;
const run = async (code: string, stdin: string[], level: RobotLevel | null): Promise<PyRunResult> => {
  pyo.globals.set("__cq_code", code);
  pyo.globals.set("__cq_stdin", JSON.stringify(stdin));
  pyo.globals.set("__cq_level", JSON.stringify(level));
  return JSON.parse(pyo.runPython(runCall()) as string) as PyRunResult;
};

beforeAll(async () => {
  pyo = await loadPyodide({ stdout: () => {}, stderr: () => {} });
  pyo.runPython(PYTHON_PRELUDE.replace("${MAX_ROBOT_STEPS}", String(MAX_ROBOT_STEPS)));
}, 120_000);

describe("уроки на Python: эталоны проходят, стартовый код — нет", () => {
  const lessons = [...courseLessons("python"), ...courseLessons("python-2"), ...courseLessons("kiber"), ...courseLessons("nejroseti"),
  ...["py-oshibki", "py-funkcii", "py-dannye", "py-zadachnik", "py-proekt"].flatMap((id) => courseLessons(id))];
  it("59 уроков Python — все на Python", () => {
    expect(lessons).toHaveLength(59);
    for (const l of lessons) expect(l.lang, l.slug).toBe("python");
  });

  for (const l of lessons) {
    it(l.slug, async () => {
      const level = l.robot ?? null;
      const good = await evaluatePythonChecks(run, l.reference, l.checks, level);
      expect(good.results.filter((r) => !r.ok).map((r) => r.message), "эталон").toEqual([]);
      const starter = l.track === "practice" ? l.starter : l.starter!;
      const bad = await evaluatePythonChecks(run, starter, l.checks, level);
      expect(bad.results.every((r) => r.ok), "стартовый код не должен проходить").toBe(false);
    }, 30_000);
  }
});

const runSteps = async (code: string, stdin: string[] = [], level: RobotLevel | null = null): Promise<PyRunResult> => {
  pyo.globals.set("__cq_code", code);
  pyo.globals.set("__cq_stdin", JSON.stringify(stdin));
  pyo.globals.set("__cq_level", JSON.stringify(level));
  return JSON.parse(pyo.runPython(runCall(true)) as string) as PyRunResult;
};

describe("«По шагам»", () => {
  it("показывает строку, переменные и вывод перед каждым шагом", async () => {
    const r = await runSteps("x = 2\nx = x * 5\nprint(x)");
    expect(r.steps!.map((s) => s.line)).toEqual([1, 2, 3, null]);
    expect(r.steps![2]!.vars).toEqual([{ name: "x", value: "10", fn: null }]);
    expect(r.steps!.map((s) => s.out)).toEqual([0, 0, 0, 1]);
    expect(r.stepsCut).toBe(false);
  });
  it("заходит в функцию и показывает её ответ", async () => {
    const r = await runSteps("def twice(n):\n    return n * 2\n\na = twice(4)");
    expect(r.steps!.some((s) => s.vars.some((v) => v.fn === "twice" && v.name === "n" && v.value === "4"))).toBe(true);
    expect(r.steps!.find((s) => s.ret)?.ret).toEqual({ fn: "twice", value: "8" });
  });
  it("бесконечный цикл обрезается, а не виснет", async () => {
    const r = await runSteps("n = 0\nwhile True:\n    n = n + 1");
    expect(r.stepsCut).toBe(true);
    expect(r.steps).toHaveLength(MAX_TRACE_STEPS);
    expect(r.error).toBeNull();
  });
  it("ошибка сохраняет строку, обычный запуск шагов не пишет", async () => {
    const r = await runSteps("a = 1\nb = a / 0");
    expect(r.error?.line).toBe(2);
    expect((await run("a = 1", [], null)).steps).toBeUndefined();
  });
});

describe("«Экспедиция Кью»", () => {
  for (const { level } of worlds.flatMap((w) => w.levels.map((l) => ({ level: l })))) {
    it(level.id, async () => {
      expect((await evaluateLevel(run, level.solution, level)).stars, "эталон").toBe(3);
      expect((await evaluateLevel(run, level.start, level)).stars, "заготовка").toBe(0);
    }, 30_000);
  }
  it("звёзды: без кристаллов и длинной программой их меньше", async () => {
    const [w1, w2] = worlds;
    expect((await evaluateLevel(run, "robot.right(4)", w1!.levels[2]!)).stars).toBe(0);
    expect((await evaluateLevel(run, "robot.right()\nrobot.up()\n".repeat(5), w2!.levels[0]!)).stars).toBe(0);
    expect((await evaluateLevel(run, "robot.right(); robot.up(); ".repeat(5), w2!.levels[0]!)).stars).toBe(0);
    const mosty = worlds[3]!;
    expect((await evaluateLevel(run, "for i in range(3):\n    robot.up(2)\n    robot.right(2)\n    robot.down(2)\n", mosty.levels[0]!)).stars).toBe(0);
  });
});

describe("робот и ввод", () => {
  const L: RobotLevel = { width: 4, height: 2, start: [0, 0], goal: [3, 0], walls: [[1, 1]], gems: [[2, 0]] };
  it("врезается в стену и сообщает строку", async () => {
    const r = await run("robot.right()\nrobot.down()", [], L);
    expect(r.error?.type).toBe("RobotCrash");
    expect(r.error?.line).toBe(2);
    expect(r.robot?.crashed).toBe(true);
  });
  it("бесконечное хождение по кругу останавливается", async () => {
    const r = await run("while True:\n    robot.right()\n    robot.left()", [], L);
    expect(r.error?.type).toBe("RobotLost");
  });
  it("input показывает вопрос и ответ, нехватка ввода — понятная ошибка", async () => {
    const r = await run('a = input("Кто? ")\nprint("Привет,", a)\nb = input()', ["кот"], null);
    expect(r.output).toEqual(["Кто? кот", "Привет, кот"]);
    expect(r.error?.type).toBe("EOFError");
  });
});

const py = (code: string): ProjectFiles => ({ html: "", css: "", js: "", py: code });
const sourceOk = (slug: string, code: string) => {
  const lesson = getLesson(slug)!;
  return lesson.checks.filter((c): c is Extract<Check, { kind: "source" }> => c.kind === "source")
    .every((c) => runSourceCheck(c, py(code)));
};

describe("методист: обходные решения не проходят автопроверку", () => {
  it("zp-dnevnik-chteniya: строка average(pages) без вызова не проходит", async () => {
    const lesson = getLesson("zp-dnevnik-chteniya")!;
    const fake = py(`def average(numbers):
    return 0

pages = []
while True:
    text = input("Страниц или всё: ")
    if text == "всё":
        break
    pages.append(int(text))
if len(pages) == 0:
    print("Записей пока нет")
else:
    print("Всего:", sum(pages))
    print("В среднем:", 15.0)
    print("Лучший день:", max(pages))
print("average(pages)")
`);
    const bad = await evaluatePythonChecks(run, fake, lesson.checks, null);
    expect(bad.results.every((r) => r.ok)).toBe(false);
    const good = await evaluatePythonChecks(run, lesson.reference, lesson.checks, null);
    expect(good.results.filter((r) => !r.ok)).toEqual([]);
  }, 30_000);

  it("py-ekzamen: одного def count_active мало, нужен вызов", () => {
    const unused = `def count_active(days):\n    return 0\nprint("Активных дней: 0 из 0")\n`;
    const called = `def count_active(days):\n    return 0\nresult = count_active([])\nprint(result)\n`;
    expect(sourceOk("py-ekzamen", unused)).toBe(false);
    expect(sourceOk("py-ekzamen", called)).toBe(true);
  });

  it("функции без вызова не засчитываются", () => {
    expect(sourceOk("py-parametr", `def invite(name):\n    print(name)\nprint("Лис, приходи на праздник!")\nprint("Кью, приходи на праздник!")\n`)).toBe(false);
    expect(sourceOk("py-dva-parametra", `def line(symbol, size):\n    print(symbol * size)\nprint("*" * 5)\nprint("Кот")\nprint("-" * 5)\n`)).toBe(false);
    expect(sourceOk("py-magazin-kyu", `def total_price(prices):\n    s = 0\n    for p in prices:\n        s = s + p\n    return s\ndef with_discount(amount):\n    return amount\nprint("Сумма:", 0)\n`)).toBe(false);
    expect(sourceOk("py-dnevnik-pogody", `def average(numbers):\n    return 0\nprint("Среднее:", 6)\n`)).toBe(false);
  });

  it("py-otvet-funkcii принимает return (width * height)", () => {
    expect(sourceOk("py-otvet-funkcii", "def area(width, height):\n    return (width * height)\nwall = area(5, 3)\nwindow = area(2, 1)\n")).toBe(true);
    expect(sourceOk("py-otvet-funkcii", "def area(width, height):\n    return 0\nwall = area(5, 3)\nwindow = area(2, 1)\n")).toBe(false);
  });

  it("py-samyj-samyj требует сравнение в цикле и запрещает max/min", () => {
    const loop = `warm = temps[0]\ncold = temps[0]\nfor t in temps:\n    if t > warm:\n        warm = t\n    if t < cold:\n        cold = t\n`;
    expect(sourceOk("py-samyj-samyj", loop)).toBe(true);
    expect(sourceOk("py-samyj-samyj", "for t in temps:\n    pass\nwarm = max(temps)\ncold = min(temps)\n")).toBe(false);
  });

  it("py-poisk не принимает shelf.index", () => {
    const loop = `def find(shelf, book):\n    for i in range(len(shelf)):\n        if shelf[i] == book:\n            return i\n    return -1\n`;
    const indexed = `def find(shelf, book):\n    for i in range(len(shelf)):\n        pass\n    if book in shelf:\n        return shelf.index(book)\n    return -1\n`;
    expect(sourceOk("py-poisk", loop)).toBe(true);
    expect(sourceOk("py-poisk", indexed)).toBe(false);
  });

  it("py-tablica-rekordov принимает break и срез top[:3]", () => {
    expect(sourceOk("py-tablica-rekordov", `if text == "всё":\n    break\ntop = sorted(scores, reverse=True)\nfor score in top:\n    if place > 3:\n        break\n`)).toBe(true);
    expect(sourceOk("py-tablica-rekordov", `if text == "всё":\n    break\ntop = sorted(scores, reverse=True)\nfor score in top[:3]:\n    print(score)\n`)).toBe(true);
  });

  it("ii-odnobokie-dannye требует обновление count[name]", () => {
    expect(sourceOk("ii-odnobokie-dannye", `count[name] = count[name] + 1\n`)).toBe(true);
    expect(sourceOk("ii-odnobokie-dannye", `print("вишня — примеров: 2")\n`)).toBe(false);
  });

  it("py-otladochnyj-print не пропускает оставшийся фонарик", () => {
    const fixed = `total = 0\nfor coin in coins:\n    total = total + coin\nprint("Всего:", total)\n`;
    expect(sourceOk("py-otladochnyj-print", fixed)).toBe(true);
    expect(sourceOk("py-otladochnyj-print", `${fixed}print("шаг", coin, total)\n`)).toBe(false);
  });

  it("py-tri-oshibki: захардкоженный периметр 16 больше не проходит", async () => {
    const lesson = getLesson("py-tri-oshibki")!;
    const hardcoded = py(`width = int(input("Ширина: "))
height = int(input("Высота: "))
if width == height:
    print("Это квадрат")
print("Периметр:", 16)
`);
    const bad = await evaluatePythonChecks(run, hardcoded, lesson.checks, null);
    expect(bad.results.every((r) => r.ok)).toBe(false);
    const good = await evaluatePythonChecks(run, lesson.reference, lesson.checks, null);
    expect(good.results.filter((r) => !r.ok)).toEqual([]);
  }, 30_000);
});

describe("объяснения ошибок Python", () => {
  it("по-русски и с подсказкой", () => {
    expect(explainPyError({ type: "SyntaxError", message: "expected ':' (<твой код>, line 1)", line: 1 })).toContain("двоеточие");
    expect(explainPyError({ type: "IndentationError", message: "expected an indented block after 'for' statement on line 1", line: 2 })).toContain("4 пробела");
    expect(explainPyError({ type: "NameError", message: "name 'pritn' is not defined", line: 1 })).toContain("print");
    expect(explainPyError({ type: "AttributeError", message: "'Robot' object has no attribute 'rigth'", line: 1 })).toContain("right");
    expect(explainPyError({ type: "TypeError", message: 'can only concatenate str (not "int") to str', line: 1 })).toContain("int(input())");
    expect(suggestPyName("prnt")).toBe("print");
    expect(suggestPyName("robot")).toBeNull();
  });
});
