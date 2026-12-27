import { BIG_COURSES, bigCourseChapters, type BigCourseId } from "@/content/courses";
import type { Lesson } from "@/content/lessons/types";
import { bigCourseLessons, cardTitle } from "@/lib/courses/progressView";
import type { ProgressData } from "@/lib/progress/store";

/**
 * «Показать взрослому»: сводка из данных этого браузера.
 * Имени, возраста, кода и ответов ребёнка здесь нет. Сводка никуда не отправляется.
 */
export type Report = {
  done: number;
  total: number;
  /** пройдены входной проверкой, без решения */
  skipped: number;
  courses: { id: BigCourseId; title: string; done: number; total: number; now: string | null }[];
  /** было трудно, но урок пройден */
  hardPassed: string[];
  /** было трудно и урок пока не пройден */
  hardOpen: string[];
  /** темы, где в тесте с первого раза верна половина ответов или меньше */
  weakQuiz: string[];
  /** умения из пройденных целиком глав, последние — первыми */
  skills: string[];
  /** последний решённый урок */
  last: { title: string; goal: string; learned: string[] } | null;
};

const SHOW = 6;
const named = (l: Lesson) => `${l.title}`;

export function buildReport(progress: ProgressData, hard: string[]): Report {
  const all = BIG_COURSES.flatMap((b) => bigCourseLessons(b.id));
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const completed = progress.completed.filter((s) => bySlug.has(s));
  const done = new Set(completed);
  const solved = completed.filter((s) => progress.results[s]);
  const hardLessons = [...hard].reverse().flatMap((s) => bySlug.get(s) ?? []);
  const chapters = BIG_COURSES.flatMap((b) => bigCourseChapters(b.id));
  const lastSlug = [...solved].sort((a, b) => progress.results[b]!.savedAt - progress.results[a]!.savedAt)[0];
  const last = lastSlug ? bySlug.get(lastSlug)! : null;

  return {
    done: completed.length,
    total: all.length,
    skipped: completed.length - solved.length,
    courses: BIG_COURSES.map((b) => {
      const items = bigCourseLessons(b.id);
      const n = items.filter((l) => done.has(l.slug)).length;
      const nextLesson = items.find((l) => !done.has(l.slug));
      const chapter = nextLesson && chapters.find((c) => c.id === nextLesson.course);
      return { id: b.id, title: b.title, done: n, total: items.length, now: n > 0 && chapter ? cardTitle(chapter) : null };
    }).filter((c) => c.done > 0),
    hardPassed: hardLessons.filter((l) => done.has(l.slug)).slice(0, SHOW).map(named),
    hardOpen: hardLessons.filter((l) => !done.has(l.slug)).slice(0, SHOW).map(named),
    weakQuiz: [...completed]
      .reverse()
      .filter((s) => {
        const q = progress.quiz[s];
        return q !== undefined && q.total > 0 && q.correct * 2 <= q.total;
      })
      .slice(0, SHOW)
      .map((s) => named(bySlug.get(s)!)),
    skills: chapters
      .filter((c) => {
        const items = all.filter((l) => l.course === c.id);
        return items.length > 0 && items.every((l) => progress.results[l.slug] && done.has(l.slug));
      })
      .reverse()
      .flatMap((c) => c.skills ?? [])
      .slice(0, 8),
    last: last && { title: last.title, goal: last.goal, learned: last.learned },
  };
}

const list = (title: string, items: string[]) => (items.length > 0 ? [`${title}:`, ...items.map((x) => `— ${x}`), ""] : []);

/** Та же сводка обычным текстом — чтобы взрослый мог скопировать её сам. */
export function reportText(r: Report, date: string): string {
  return [
    `CodeQuest, сводка на ${date}`,
    `Пройдено уроков: ${r.done} из ${r.total}${r.skipped > 0 ? `, из них по входной проверке: ${r.skipped}` : ""}`,
    ...r.courses.map((c) => `${c.title}: ${c.done} из ${c.total}${c.now ? `, сейчас «${c.now}»` : ""}`),
    "",
    ...list("Трудно и пока не пройдено", r.hardOpen),
    ...list("Было трудно, но пройдено", r.hardPassed),
    ...list("Стоит повторить по итогам тестов", r.weakQuiz),
    ...list("Уже умеет", r.skills),
  ]
    .join("\n")
    .trim();
}
