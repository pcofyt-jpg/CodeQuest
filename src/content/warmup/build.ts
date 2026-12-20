import type { Exercise, Lesson } from "@/content/lessons/types";
import { EXPLICIT_WARMUPS } from "./explicit";
import type { LessonWarmup, WarmupHints, WarmupStep } from "./types";

function clipSentences(paragraphs: string[], max = 3): string[] {
  const text = paragraphs.join(" ");
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.length > 110 ? `${s.slice(0, 107).trim()}…` : s));
  const out = parts.slice(0, max);
  while (out.length < 2) out.push("Сначала прочитай короткий пример, потом ответь.");
  return out;
}

function hintsFor(lesson: Lesson, topic: string): WarmupHints {
  const lang = lesson.lang === "python" ? "python" : lesson.focusFile;
  const analogous =
    lang === "py"
      ? { title: "Похожий случай", code: 'print("Маяк")', note: "Другие слова, та же идея команды." }
      : lang === "css"
        ? { title: "Похожий случай", code: "h3 {\n  color: navy;\n}", note: "Другой селектор и цвет, та же схема правила." }
        : lang === "js"
          ? { title: "Похожий случай", code: 'label.textContent = "Старт";', note: "Другое имя и текст, та же команда." }
          : { title: "Похожий случай", code: "<h2>Маяк</h2>", note: "Другой текст в похожих тегах." };
  return {
    first: `Этот ответ не совпадает со смыслом примера. Подумай, что делает «${topic}».`,
    second: `Смотри на главную деталь примера. Какая часть кода отвечает за «${topic}»?`,
    analogous,
  };
}

function padOptions(options: string[], correct: number): { options: string[]; correct: number } {
  const next = [...options];
  const extras = ["Ничего не изменится", "Появится ошибка и страница исчезнет", "Код сам себя исправит"];
  for (const extra of extras) {
    if (next.length >= 3) break;
    if (!next.includes(extra)) next.push(extra);
  }
  return { options: next.slice(0, 4), correct: Math.min(correct, next.length - 1) };
}

function analogousCode(lesson: Lesson): string {
  if (lesson.lang === "python") return 'print("Маяк")';
  if (lesson.focusFile === "css") return "h2 {\n  color: teal;\n}";
  if (lesson.focusFile === "js") return 'note.textContent = "Готово";';
  return "<h2>Маяк</h2>";
}

function questionFor(lesson: Lesson): string {
  if (lesson.lang === "python" || lesson.focusFile === "js") return "Что выведет код?";
  return "Как изменится страница?";
}

function fromChoice(lesson: Lesson, ex: Extract<Exercise, { kind: "choice" }>, index: number): WarmupStep {
  const padded = padOptions(ex.options, ex.correct);
  return {
    kind: "predict",
    id: `${lesson.slug}:${index}`,
    idea: clipSentences(lesson.explanation),
    code: ex.code && ex.code.length < 180 ? ex.code : analogousCode(lesson),
    question: ex.question.includes("?") ? ex.question : questionFor(lesson),
    options: padded.options,
    correct: padded.correct,
    explain: ex.explain,
    hints: hintsFor(lesson, lesson.newTerms[0] ?? lesson.title),
  };
}

function fromQuiz(lesson: Lesson, index: number): WarmupStep | null {
  const q = lesson.quiz[0];
  if (!q) return null;
  const padded = padOptions(q.options, q.correct);
  return {
    kind: "predict",
    id: `${lesson.slug}:${index}`,
    idea: clipSentences(lesson.explanation),
    code: q.code && q.code.length < 180 ? q.code : analogousCode(lesson),
    question: q.question,
    options: padded.options,
    correct: padded.correct,
    explain: q.explain,
    hints: hintsFor(lesson, lesson.title),
  };
}

function generatedPredict(lesson: Lesson, index: number): WarmupStep {
  const code = analogousCode(lesson);
  const py = lesson.lang === "python";
  const css = lesson.focusFile === "css";
  const js = lesson.focusFile === "js";
  const options = py
    ? ["Программа напечатает «Маяк»", "Робот нарисует кнопку", "Страница станет красной", "Ничего не произойдёт"]
    : css
      ? ["Текст заголовков h2 станет бирюзовым", "Появится новый абзац", "Страница удалит заголовок", "Ничего: CSS не работает"]
      : js
        ? ["Текст элемента note станет «Готово»", "Откроется новое окно", "Пропадёт весь HTML", "Ничего не изменится"]
        : ["Появится заголовок «Маяк»", "Страница покажет сами теги", "Появится кнопка", "Ничего не изменится"];
  return {
    kind: "predict",
    id: `${lesson.slug}:${index}`,
    idea: clipSentences(lesson.explanation),
    code,
    question: questionFor(lesson),
    options,
    correct: 0,
    explain: lesson.learned[0] ?? "Сверь ответ с тем, что делает этот короткий пример.",
    hints: hintsFor(lesson, lesson.title),
  };
}

function fromOrder(lesson: Lesson, lines: string[], prompt: string, explain: string, index: number): WarmupStep {
  const safe = lines.filter((l) => l.length < 80).slice(0, 5);
  const use = safe.length >= 3 ? safe : analogousLines(lesson);
  return {
    kind: "order",
    id: `${lesson.slug}:${index}`,
    prompt,
    lines: use,
    explain,
    hints: hintsFor(lesson, "порядок строк"),
  };
}

function analogousLines(lesson: Lesson): string[] {
  if (lesson.lang === "python") return ['name = "Маяк"', "print(name)"];
  if (lesson.focusFile === "css") return ["h2 {", "  color: teal;", "}"];
  if (lesson.focusFile === "js") return ['const note = document.querySelector("#note");', 'note.textContent = "Готово";'];
  return ["<h2>", "Маяк", "</h2>"];
}

function chipsStep(lesson: Lesson, index: number): WarmupStep {
  const chips =
    lesson.lang === "python"
      ? ["print", "(", '"Маяк"', ")"]
      : lesson.focusFile === "css"
        ? ["h2", "{", "color:", "teal;", "}"]
        : lesson.focusFile === "js"
          ? ["note", ".", "textContent", "=", '"Готово"']
          : ["<h2>", "Маяк", "</h2>"];
  return {
    kind: "chips",
    id: `${lesson.slug}:${index}`,
    prompt: "Собери короткую строку из кусочков. Нажми чип, чтобы поставить его, нажми в строке — вернуть.",
    chips,
    explain: "Порядок кусочков важен: команда читается слева направо.",
    hints: hintsFor(lesson, "сборку строки"),
  };
}

function brokenStep(lesson: Lesson, index: number): WarmupStep {
  if (lesson.lang === "python") {
    return {
      kind: "broken",
      id: `${lesson.slug}:${index}`,
      prompt: "Найди сломанную строку и почему она сломана.",
      lines: ['name = "Маяк"', "print name"],
      brokenIndex: 1,
      whyOptions: ["У print нет скобок", "Слишком короткое имя", "Нужен тег h1"],
      whyCorrect: 0,
      explain: "В Python у print всегда скобки: print(name).",
      hints: hintsFor(lesson, "скобки print"),
    };
  }
  if (lesson.focusFile === "css") {
    return {
      kind: "broken",
      id: `${lesson.slug}:${index}`,
      prompt: "Найди сломанную строку и почему она сломана.",
      lines: ["h2 {", "  color teal;", "}"],
      brokenIndex: 1,
      whyOptions: ["Нет двоеточия после color", "Лишняя скобка", "Цвет нельзя писать словом"],
      whyCorrect: 0,
      explain: "В CSS после имени свойства ставят двоеточие.",
      hints: hintsFor(lesson, "двоеточие в CSS"),
    };
  }
  return {
    kind: "broken",
    id: `${lesson.slug}:${index}`,
    prompt: "Найди сломанную строку и почему она сломана.",
    lines: ["<h2>Маяк</h2>", "<p>Сигнал<p>"],
    brokenIndex: 1,
    whyOptions: ["У закрывающего тега нет косой черты", "Абзац слишком короткий", "Нужен CSS"],
    whyCorrect: 0,
    explain: "Закрывающий тег пишется с косой чертой: </p>.",
    hints: hintsFor(lesson, "пару тегов"),
  };
}

function fillStep(lesson: Lesson, ex: Extract<Exercise, { kind: "fill" }> | null, index: number): WarmupStep {
  if (ex) {
    return {
      kind: "fill",
      id: `${lesson.slug}:${index}`,
      prompt: ex.prompt,
      before: ex.before,
      after: ex.after,
      answers: ex.answers,
      explain: ex.explain,
      hints: hintsFor(lesson, "пропуск"),
    };
  }
  if (lesson.lang === "python") {
    return {
      kind: "fill",
      id: `${lesson.slug}:${index}`,
      prompt: "Допиши имя команды печати.",
      before: "",
      after: '("Маяк")',
      answers: ["print"],
      explain: "print печатает текст.",
      hints: hintsFor(lesson, "print"),
    };
  }
  if (lesson.focusFile === "css") {
    return {
      kind: "fill",
      id: `${lesson.slug}:${index}`,
      prompt: "Какое свойство меняет цвет текста?",
      before: "h2 { ",
      after: ": teal; }",
      answers: ["color"],
      explain: "color — цвет текста.",
      hints: hintsFor(lesson, "color"),
    };
  }
  return {
    kind: "fill",
    id: `${lesson.slug}:${index}`,
    prompt: "Допиши закрывающий тег.",
    before: "<h2>Маяк",
    after: "",
    answers: ["</h2>"],
    explain: "Закрывающий тег с косой чертой.",
    hints: hintsFor(lesson, "закрывающий тег"),
  };
}

function leaksSolution(lesson: Lesson, step: WarmupStep): boolean {
  const ref = `${lesson.reference.html}\n${lesson.reference.css}\n${lesson.reference.js}\n${lesson.reference.py ?? ""}`;
  const blob =
    step.kind === "predict"
      ? step.code
      : step.kind === "order"
        ? step.lines.join("\n")
        : step.kind === "chips"
          ? step.chips.join("")
          : step.kind === "broken"
            ? step.lines.join("\n")
            : `${step.before}${step.answers[0] ?? ""}${step.after}`;
  const compact = blob.replace(/\s+/g, " ").trim();
  return compact.length > 24 && ref.replace(/\s+/g, " ").includes(compact);
}

function sanitize(lesson: Lesson, step: WarmupStep): WarmupStep {
  if (!leaksSolution(lesson, step)) return step;
  if (step.kind === "predict") return { ...step, code: analogousCode(lesson) };
  if (step.kind === "order") return { ...step, lines: analogousLines(lesson) };
  if (step.kind === "chips") return chipsStep(lesson, Number(step.id.split(":")[1] ?? 1));
  if (step.kind === "fill") return fillStep(lesson, null, Number(step.id.split(":")[1] ?? 2));
  if (step.kind === "broken") return brokenStep(lesson, Number(step.id.split(":")[1] ?? 1));
  return step;
}

/** Собирает 2–3 шага разминки для любого урока. Явные пакеты важнее автосборки. */
export function buildWarmup(lesson: Lesson): LessonWarmup {
  const explicit = EXPLICIT_WARMUPS[lesson.slug];
  if (explicit) return explicit;

  const practice = lesson.practice ?? [];
  const choice = practice.find((e): e is Extract<Exercise, { kind: "choice" }> => e.kind === "choice");
  const order = practice.find((e): e is Extract<Exercise, { kind: "order" }> => e.kind === "order");
  const fill = practice.find((e): e is Extract<Exercise, { kind: "fill" }> => e.kind === "fill") ?? null;

  const steps: WarmupStep[] = [];
  steps.push(choice ? fromChoice(lesson, choice, 0) : (fromQuiz(lesson, 0) ?? generatedPredict(lesson, 0)));

  if (order) steps.push(fromOrder(lesson, order.lines, order.prompt, order.explain, 1));
  else if (lesson.number % 2 === 0) steps.push(brokenStep(lesson, 1));
  else steps.push(chipsStep(lesson, 1));

  const complex = (lesson.checks?.length ?? 0) >= 3 || lesson.course === "igry" || lesson.lang === "python";
  if (complex || fill) steps.push(fillStep(lesson, fill, 2));

  return { slug: lesson.slug, steps: steps.slice(0, 3).map((s) => sanitize(lesson, s)) };
}
