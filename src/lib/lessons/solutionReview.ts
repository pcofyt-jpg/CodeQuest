import type { CodeFile, Lesson, ProjectFiles } from "@/content/lessons/types";

/**
 * «Разбор решения» (CQ-021, CQ-029, CQ-032).
 * Пример — это reference урока. Блок есть только если пример утверждён.
 */

export const FILE_ORDER: CodeFile[] = ["html", "css", "js", "py"];

/** Имена файлов в строке «Эти файлы не менялись» — как ключи файлов урока. */
export const FILE_NAMES: Record<CodeFile, string> = { html: "html", css: "css", js: "js", py: "py" };

export const REVIEW_LABELS: Record<CodeFile, string> = {
  html: "HTML",
  css: "CSS",
  js: "JavaScript",
  py: "Python",
};

/** 16 проектных уроков, где над примером стоит фраза редактора. */
export const PROJECT_REVIEW_SLUGS = [
  "opisanie",
  "cveta",
  "kartochka",
  "naiti-element",
  "knopka",
  "dizajn",
  "schetchik",
  "moj-proekt",
  "spiski",
  "menyu",
  "kartinki",
  "otstupy",
  "ramki",
  "ryad",
  "centr",
  "telefon",
] as const;

export const VARIANT_PHRASE =
  "Вот один из вариантов решения. У тебя может получиться по-другому, и это нормально.";

export const UNCHANGED_FILES_PREFIX = "Эти файлы не менялись: ";

export const PLUS_HINT =
  "Строки со знаком + — те, которых нет в твоём коде. Не копируй: перепиши их вручную и подумай, что делает каждая. Так решение запомнится.";

export function isProjectReviewLesson(slug: string): boolean {
  return (PROJECT_REVIEW_SLUGS as readonly string[]).includes(slug);
}

function fileText(files: ProjectFiles, file: CodeFile): string {
  return files[file] ?? "";
}

export type ReviewLine = { text: string; plus: boolean };
export type ReviewFile = { file: CodeFile; label: string; lines: ReviewLine[] };

export type ReviewModel = {
  files: ReviewFile[];
  unchangedLine: string | null;
  phrase: string | null;
  /** Что показать под кодом: пункты «Почему так» или прежний итог урока. */
  because: string[];
  becauseIsLearned: boolean;
};

/** Строка эталона получает «+», если её текста нет среди непустых строк базового кода. */
export function lineIsNew(line: string, baseline: string): boolean {
  if (line.trim() === "") return false;
  const have = new Set(
    baseline
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  );
  return !have.has(line.trim());
}

/**
 * plusBaseline: для 16 проектных уроков — стартовая точка урока
 * (эталон прошлого урока + заготовка). Для остальных — код ребёнка.
 */
export function buildReview(lesson: Lesson, current: ProjectFiles, plusBaseline: ProjectFiles): ReviewModel | null {
  const shown: ReviewFile[] = [];
  const unchanged: string[] = [];
  for (const file of FILE_ORDER) {
    const reference = fileText(lesson.reference, file);
    if (reference.trim() === "") continue;
    if (reference === fileText(current, file)) {
      unchanged.push(FILE_NAMES[file]);
      continue;
    }
    const base = fileText(plusBaseline, file);
    const lines = reference.replace(/\n$/, "").split("\n").map((text) => ({ text, plus: lineIsNew(text, base) }));
    shown.push({ file, label: REVIEW_LABELS[file], lines });
  }
  const why = (lesson.why ?? []).map((item) => item.trim()).filter(Boolean);
  return {
    files: shown,
    unchangedLine: unchanged.length > 0 ? `${UNCHANGED_FILES_PREFIX}${unchanged.join(", ")}.` : null,
    phrase: isProjectReviewLesson(lesson.slug) ? VARIANT_PHRASE : null,
    because: why.length > 0 ? why : lesson.learned,
    becauseIsLearned: why.length === 0,
  };
}
