import { describe, expect, it } from "vitest";
import { lessons } from "./catalog";
import type { Check } from "./types";
import { glossary } from "@/content/glossary";

const lesson = (slug: string) => lessons.find((item) => item.slug === slug)!;
const checks = (slug: string): Check[] => lesson(slug).checks;

describe("строгие проверки уроков", () => {
  it("z1-kartochka требует белый фон, padding 16px и радиус 12px", () => {
    const list = checks("z1-kartochka");
    expect(list).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "styleIs", selector: ".card", property: "padding-top", values: ["16px"] }),
        expect.objectContaining({ kind: "styleIs", selector: ".card", property: "border-top-left-radius", values: ["12px"] }),
        expect.objectContaining({
          kind: "styleIs",
          selector: ".card",
          property: "background-color",
          values: ["rgb(255, 255, 255)"],
        }),
      ]),
    );
    expect(list.some((c) => c.kind === "styleNot")).toBe(false);
  });

  it("z2-otstupy требует точные отступы 12px и 16px", () => {
    const list = checks("z2-otstupy");
    expect(list).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "styleIs", property: "padding-top", values: ["12px"] }),
        expect.objectContaining({ kind: "styleIs", property: "margin-bottom", values: ["16px"] }),
      ]),
    );
  });

  it("z2-centr требует max-width 400px", () => {
    expect(checks("z2-centr")).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: "styleIs", property: "max-width", values: ["400px"] })]),
    );
  });

  it("moj-proekt проверяет, что новая кнопка меняет страницу", () => {
    expect(checks("moj-proekt").some((c) => c.kind === "newButtonChangesPage")).toBe(true);
  });

  it("svoya-igra проверяет, что действие игрока меняет страницу", () => {
    expect(checks("svoya-igra").some((c) => c.kind === "playerActionChangesPage")).toBe(true);
  });
});

describe("тексты без старого вопроса шифра и без стрелок в примере HTML/CSS/JS", () => {
  it("в kiber-cezar новый вопрос про «кот»", () => {
    const practice = lesson("kiber-cezar").practice?.[1];
    expect(practice?.kind).toBe("choice");
    if (practice?.kind !== "choice") return;
    expect(practice.question).toBe("Слово «кот» со сдвигом 1 — это…");
    expect(practice.options).toEqual(["«лпу»", "«йнс»", "«кот»"]);
  });

  it("пример html-css-js копируется как рабочий код", () => {
    const term = glossary.find((t) => t.id === "html-css-js")!;
    expect(term.example).toBe(
      '<button>Нажми</button>\nbutton { color: red; }\nbutton.addEventListener("click", function () { button.textContent = "Нажато!"; });',
    );
    expect(term.example).not.toContain("←");
    expect(term.example).not.toContain("…");
    expect(term.note).toBe(
      "Первая строка HTML (кнопка), вторая CSS (цвет), третья JavaScript (действие при нажатии). В студии их пишут в разных вкладках.",
    );
  });
});
