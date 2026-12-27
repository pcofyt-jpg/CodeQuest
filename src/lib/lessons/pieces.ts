import type { CodeFile, Lesson, ProjectFiles } from "@/content/lessons/types";
import { optionOrder } from "@/lib/shuffle";
import { FILE_ORDER } from "./solutionReview";

/**
 * «Собери из кусочков»: помощь после неудачных проверок.
 * Строки, которых не было в заготовке урока, перемешаны; ребёнок ставит их на место,
 * а одну допечатывает сам. В его код ничего не записывается.
 * Берём только утверждённые примеры (см. approvedExamples.ts).
 */
export const PIECES_AFTER_FAILS = 2;
const MIN_NEW_LINES = 3;
const MAX_PIECES = 9;
const TARGET_PIECES = 7;

/** Уроки-экзамены: здесь ребёнок показывает, что умеет сам. */
const EXAM_SLUGS = new Set(["ekzamen-stranica", "ekzamen-shagi", "ekzamen-knigi", "py-ekzamen"]);

/** fold — сколько строк данного кода свёрнуто, чтобы кусочки были на виду */
export type PieceRow = { kind: "given"; text: string } | { kind: "slot"; slot: number };
export type ShownRow = PieceRow | { kind: "fold"; count: number };

export type PiecesModel = {
  file: CodeFile;
  /** строки файла по порядку: данные и места для кусочков */
  rows: PieceRow[];
  /** кусочки в правильном порядке; кусочек — одна или несколько строк */
  pieces: string[];
  /** порядок показа */
  order: number[];
  /** какую строку ребёнок печатает сам: кусочек, строка в нём и образец; null — подходящей нет */
  typed: { piece: number; line: number; text: string } | null;
};

const meaningful = (l: string) => l.trim() !== "";

/** Строка, которую интересно напечатать: не скобка и не слишком длинная. */
function goodToType(line: string): boolean {
  const t = line.trim();
  return t.length >= 6 && t.length <= 44 && /[a-z]{2}/i.test(t) && !/^(\/\/|#|\/\*|<!--)/.test(t);
}

function forFile(file: CodeFile, reference: string, starter: string, seed: string): { model: PiecesModel; fresh: number } | null {
  const lines = reference.replace(/\s+$/, "").split("\n");
  // Каждая строка заготовки «покрывает» одну такую же строку примера.
  const have = new Map<string, number>();
  for (const l of starter.split("\n")) if (meaningful(l)) have.set(l.trim(), (have.get(l.trim()) ?? 0) + 1);
  const isNew = lines.map((l) => {
    if (!meaningful(l)) return false;
    const left = have.get(l.trim()) ?? 0;
    if (left > 0) {
      have.set(l.trim(), left - 1);
      return false;
    }
    return true;
  });
  const fresh = isNew.filter(Boolean).length;
  if (fresh < MIN_NEW_LINES) return null;
  const size = Math.max(1, Math.ceil(fresh / TARGET_PIECES));
  const rows: PieceRow[] = [];
  const pieces: string[] = [];
  let i = 0;
  while (i < lines.length) {
    if (!isNew[i]) {
      rows.push({ kind: "given", text: lines[i]! });
      i++;
      continue;
    }
    const part: string[] = [];
    while (i < lines.length && isNew[i] && part.length < size) part.push(lines[i++]!);
    rows.push({ kind: "slot", slot: pieces.length });
    pieces.push(part.join("\n"));
  }
  if (pieces.length < 2 || pieces.length > MAX_PIECES) return null;
  const candidates = pieces
    .flatMap((p, piece) => p.split("\n").map((text, line) => ({ piece, line, text })))
    .filter((x) => goodToType(x.text));
  // Простой вывод текста печатать менее полезно, чем строку с логикой.
  const worth = (t: string) => t.trim().length - (/^print\(["'][^"']*["']\)$/.test(t.trim()) ? 100 : 0);
  const typed = candidates.sort((a, b) => worth(b.text) - worth(a.text))[0] ?? null;
  return { model: { file, rows, pieces, order: optionOrder(seed + file, pieces.length), typed }, fresh };
}

export function buildPieces(lesson: Lesson, starter: ProjectFiles): PiecesModel | null {
  if (EXAM_SLUGS.has(lesson.slug)) return null;
  const all = FILE_ORDER.flatMap((file) => {
    const reference = lesson.reference[file] ?? "";
    if (!reference.trim()) return [];
    const r = forFile(file, reference, starter[file] ?? "", lesson.slug);
    return r ? [r] : [];
  });
  const focus = all.find((r) => r.model.file === lesson.focusFile);
  return (focus ?? all.sort((a, b) => b.fresh - a.fresh)[0])?.model ?? null;
}

/** Для показа: длинные участки данного кода сворачиваем, рядом с местами оставляем по две строки. */
export function foldRows(rows: PieceRow[]): ShownRow[] {
  const NEAR = 2;
  const near = (i: number) => rows.slice(Math.max(0, i - NEAR), i + NEAR + 1).some((r) => r.kind === "slot");
  const out: ShownRow[] = [];
  rows.forEach((r, i) => {
    if (r.kind === "slot" || near(i)) {
      out.push(r);
      return;
    }
    const last = out.at(-1);
    if (last?.kind === "fold") last.count++;
    else out.push({ kind: "fold", count: 1 });
  });
  return out;
}

/** Пример урока, где кусочки стоят так, как их поставил ребёнок. */
export function assemble(lesson: Lesson, model: PiecesModel, placed: number[]): ProjectFiles {
  const text = model.rows.map((r) => (r.kind === "given" ? r.text : model.pieces[placed[r.slot]!]!)).join("\n");
  return { ...lesson.reference, [model.file]: `${text}\n` };
}

/** Порядок как в примере; одинаковые кусочки взаимозаменяемы. */
export function sameOrder(model: PiecesModel, placed: number[]): boolean {
  return placed.length === model.pieces.length && placed.every((p, slot) => model.pieces[p] === model.pieces[slot]);
}

const plain = (s: string) =>
  s
    .trim()
    .replace(/'/g, '"')
    .replace(/;$/, "")
    .replace(/\s+/g, "");

/** Напечатанная строка: пробелы, вид кавычек и точка с запятой в конце не важны. */
export function sameLine(sample: string, typed: string): boolean {
  return typed.trim() !== "" && plain(sample) === plain(typed);
}
