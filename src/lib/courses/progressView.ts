import { BIG_COURSES, bigCourseOfChapter, courses, type BigCourseId, type Course } from "@/content/courses";
import { courseLessons, lessons } from "@/content/lessons/catalog";
import type { Lesson } from "@/content/lessons/types";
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

export function bigCourseLessons(bigId: BigCourseId): Lesson[] {
  const big = BIG_COURSES.find((b) => b.id === bigId) ?? BIG_COURSES[0]!;
  return big.chapterIds.flatMap((id) => courseLessons(id));
}

export function bigCourseStat(bigId: BigCourseId, completed: string[]): CourseStat {
  const items = bigCourseLessons(bigId);
  return {
    done: items.filter((l) => completed.includes(l.slug)).length,
    total: items.length,
    open: items.length > 0,
  };
}

/** Следующий открытый непройденный урок в большом курсе (или последний, если всё пройдено). */
export function bigCourseNextLesson(bigId: BigCourseId, completed: string[]): Lesson {
  const items = bigCourseLessons(bigId);
  let furthest = -1;
  items.forEach((l, i) => {
    if (completed.includes(l.slug)) furthest = i;
  });
  for (let i = furthest + 1; i < items.length; i++) {
    const l = items[i]!;
    const globalIdx = lessons.findIndex((x) => x.slug === l.slug);
    if (!completed.includes(l.slug) && globalIdx >= 0 && isLessonOpen(globalIdx, completed)) return l;
  }
  const firstOpen = items.find((l) => {
    const globalIdx = lessons.findIndex((x) => x.slug === l.slug);
    return !completed.includes(l.slug) && globalIdx >= 0 && isLessonOpen(globalIdx, completed);
  });
  return firstOpen ?? items[items.length - 1]!;
}

/** Следующий урок в том же большом курсе (переходит через границы глав). */
export function nextLessonInBigCourse(slug: string): Lesson | null {
  const cur = lessons.find((l) => l.slug === slug);
  if (!cur) return null;
  const items = bigCourseLessons(bigCourseOfChapter(cur.course).id);
  const idx = items.findIndex((l) => l.slug === slug);
  return idx >= 0 && idx + 1 < items.length ? items[idx + 1]! : null;
}

/** Предыдущий урок в том же большом курсе (переходит через границы глав). */
export function prevLessonInBigCourse(slug: string): Lesson | null {
  const cur = lessons.find((l) => l.slug === slug);
  if (!cur) return null;
  const items = bigCourseLessons(bigCourseOfChapter(cur.course).id);
  const idx = items.findIndex((l) => l.slug === slug);
  return idx > 0 ? items[idx - 1]! : null;
}

export function lessonWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "урок";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "урока";
  return "уроков";
}

export function chapterWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "глава";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "главы";
  return "глав";
}

export function templateWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "шаблон";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "шаблона";
  return "шаблонов";
}

/** Короткие подписи глав: без длинных хвостов и без переносов через дефис. */
export const COURSE_CARD_TITLE: Record<string, string> = {
  start: "Старт",
  "pervyj-sajt": "Первый сайт",
  struktura: "Структура кода",
  "zadachnik-1": "Задачник 1",
  "nastoyashchij-sajt": "Настоящий сайт",
  "zadachnik-2": "Задачник 2",
  "zadachnik-3": "Задачник 3",
  "py-zadachnik": "Задачник",
  obrazec: "По образцу",
  python: "Первые шаги",
  "python-2": "Списки, циклы и словари",
  kiber: "Кибердетектив",
  igry: "Мини-игры",
  "pro-verstka": "Профи вёрстка",
  "js-spiski": "Списки и циклы",
  stranicy: "Несколько страниц",
  "igry-dvizhenie": "Игры в движении",
  internet: "Умный интернет",
  ekzameny: "Экзамены",
  nejroseti: "Нейросети",
  "py-oshibki": "Детектив ошибок",
  "py-funkcii": "Функции",
  "py-dannye": "Данные",
  "py-proekt": "Свой проект",
};

export const COURSE_CARD_TONE: Record<string, { bg: string; border: string }> = {
  start: { bg: "#fff1dc", border: "#f0d9b4" },
  "pervyj-sajt": { bg: "#e7f5ec", border: "#c9e6d2" },
  struktura: { bg: "#fff4e4", border: "#f0d9b4" },
  "zadachnik-1": { bg: "#fde8dc", border: "#f3d0be" },
  "nastoyashchij-sajt": { bg: "#e3f0fb", border: "#c5ddf2" },
  "zadachnik-2": { bg: "#fde8dc", border: "#f3d0be" },
  "zadachnik-3": { bg: "#fde8dc", border: "#f3d0be" },
  "py-zadachnik": { bg: "#fde8dc", border: "#f3d0be" },
  obrazec: { bg: "#fff1dc", border: "#f0d9b4" },
  python: { bg: "#efe6fa", border: "#d9c8f0" },
  "python-2": { bg: "#ede6fc", border: "#d6c5f5" },
  kiber: { bg: "#fde8e4", border: "#f0c8c2" },
  igry: { bg: "#f3e9ff", border: "#ddd0f2" },
  "pro-verstka": { bg: "#e3f0fb", border: "#c5ddf2" },
  "js-spiski": { bg: "#e2f7f1", border: "#b8eadb" },
  stranicy: { bg: "#e3f2fd", border: "#bbdefb" },
  "igry-dvizhenie": { bg: "#fff1e0", border: "#ffd6a5" },
  internet: { bg: "#fdeaf1", border: "#f6c9da" },
  ekzameny: { bg: "#ffece0", border: "#f7cdb2" },
  nejroseti: { bg: "#e7ecff", border: "#c9d3fb" },
  "py-oshibki": { bg: "#fff4e0", border: "#f5dcae" },
  "py-funkcii": { bg: "#e4f0fc", border: "#c3dcf4" },
  "py-dannye": { bg: "#e6f6ea", border: "#c4e6cd" },
  "py-proekt": { bg: "#fdeaf1", border: "#f6c9da" },
};

export function cardTitle(course: Course): string {
  return COURSE_CARD_TITLE[course.id] ?? course.title;
}

export function readyCourses(): Course[] {
  return courses.filter((c) => c.status === "ready");
}
