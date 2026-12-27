import type { Exercise, Lesson } from "@/content/lessons/types";
import type { DailyItem } from "./pick";

/** «Вспомни»: в каждом третьем уроке. */
const EVERY = 3;
/** Берём не самое свежее: между уроком и повторением должно пройти несколько уроков. */
const MIN_BACK = 4;
const MAX_BACK = 24;

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return h >>> 0;
}

/**
 * Одно короткое задание из давно пройденного урока того же курса — в начале нового урока.
 * path — уроки большого курса по порядку. Сначала берём уроки, где было трудно.
 * Для одного урока задание всегда одно и то же, пока не меняется пройденное.
 */
export function pickRecall(path: Lesson[], slug: string, completed: string[], hard: string[]): DailyItem | null {
  const at = path.findIndex((l) => l.slug === slug);
  if (at < MIN_BACK || at % EVERY !== 0) return null;
  const suits = (e: Exercise) => e.kind !== "type"; // перепечатать строку — не вспомнить её
  const past = path
    .slice(Math.max(0, at - MAX_BACK), at - MIN_BACK + 1)
    .filter((l) => completed.includes(l.slug) && (l.practice ?? []).some(suits));
  const difficult = past.filter((l) => hard.includes(l.slug));
  const from = difficult.length > 0 ? difficult : past;
  const lesson = from[hash(slug) % from.length];
  if (!lesson) return null;
  const items = lesson.practice!.filter(suits);
  return { exercise: items[hash(`${slug}#`) % items.length]!, caption: `из урока «${lesson.title}»` };
}
