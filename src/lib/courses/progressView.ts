import { courses, type Course } from "@/content/courses";
import { courseLessons, lessons } from "@/content/lessons/catalog";
import { isLessonOpen } from "@/lib/lessons/access";

export type CourseStat = { done: number; total: number; open: boolean };

export function courseStat(courseId: string, completed: string[]): CourseStat {
  const items = courseLessons(courseId);
  const firstIndex = lessons.findIndex((l) => l.course === courseId);
  return {
    done: items.filter((l) => completed.includes(l.slug)).length,
    total: items.length,
    open: items.length > 0 && firstIndex >= 0 && isLessonOpen(firstIndex, completed),
  };
}

export function lessonWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "урок";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "урока";
  return "уроков";
}

export function templateWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "шаблон";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "шаблона";
  return "шаблонов";
}

/** Короткие подписи карточек: без длинных хвостов и без переносов через дефис. */
export const COURSE_CARD_TITLE: Record<string, string> = {
  start: "Старт",
  "pervyj-sajt": "Первый сайт",
  struktura: "Структура кода",
  "zadachnik-1": "Задачник 1",
  "nastoyashchij-sajt": "Настоящий сайт",
  "zadachnik-2": "Задачник 2",
  obrazec: "По образцу",
  python: "Python",
  kiber: "Кибердетектив",
  igry: "Мини-игры",
  "pro-verstka": "Профи вёрстка",
  "js-spiski": "Списки и циклы",
  stranicy: "Несколько страниц",
  "igry-dvizhenie": "Игры в движении",
};

export const COURSE_CARD_TONE: Record<string, { bg: string; border: string }> = {
  start: { bg: "#fff1dc", border: "#f0d9b4" },
  "pervyj-sajt": { bg: "#e7f5ec", border: "#c9e6d2" },
  struktura: { bg: "#fff4e4", border: "#f0d9b4" },
  "zadachnik-1": { bg: "#fde8dc", border: "#f3d0be" },
  "nastoyashchij-sajt": { bg: "#e3f0fb", border: "#c5ddf2" },
  "zadachnik-2": { bg: "#fde8dc", border: "#f3d0be" },
  obrazec: { bg: "#fff1dc", border: "#f0d9b4" },
  python: { bg: "#efe6fa", border: "#d9c8f0" },
  kiber: { bg: "#fde8e4", border: "#f0c8c2" },
  igry: { bg: "#f3e9ff", border: "#ddd0f2" },
  "pro-verstka": { bg: "#e3f0fb", border: "#c5ddf2" },
  "js-spiski": { bg: "#e2f7f1", border: "#b8eadb" },
  stranicy: { bg: "#e3f2fd", border: "#bbdefb" },
  "igry-dvizhenie": { bg: "#fff1e0", border: "#ffd6a5" },
};

export function cardTitle(course: Course): string {
  return COURSE_CARD_TITLE[course.id] ?? course.title;
}

export function readyCourses(): Course[] {
  return courses.filter((c) => c.status === "ready");
}
