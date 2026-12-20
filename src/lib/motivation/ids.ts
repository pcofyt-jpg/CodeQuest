import { lessons } from "@/content/lessons/catalog";

/** Известные id уроков каталога. */
export const LESSON_SLUGS: ReadonlySet<string> = new Set(lessons.map((l) => l.slug));

const MAX_WARMUP_STEPS = 3;

/** `slug` — разминка урока целиком; `slug:0`…`slug:2` — шаг разминки. */
export function isWarmupProgressId(id: string): boolean {
  if (LESSON_SLUGS.has(id)) return true;
  const m = /^([a-z0-9-]+):([0-2])$/.exec(id);
  return !!m && LESSON_SLUGS.has(m[1]!);
}

/** Очередь повтора: только `lesson:slug` или `warmup:slug:index`. */
export function isReviewId(id: string): boolean {
  const lesson = /^lesson:([a-z0-9-]+)$/.exec(id);
  if (lesson) return LESSON_SLUGS.has(lesson[1]!);
  const warm = /^warmup:([a-z0-9-]+):([0-2])$/.exec(id);
  return !!warm && LESSON_SLUGS.has(warm[1]!) && Number(warm[2]) < MAX_WARMUP_STEPS;
}

export function warmupStepId(slug: string, index: number): string {
  return `${slug}:${index}`;
}

export function warmupReviewId(slug: string, index: number): string {
  return `warmup:${slug}:${index}`;
}

export function lessonReviewId(slug: string): string {
  return `lesson:${slug}`;
}
