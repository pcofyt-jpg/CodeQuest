"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/CourseArt";
import { FoxHero } from "@/components/art/FoxHero";
import { courses } from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import { cardTitle, COURSE_CARD_TONE, courseStat, lessonWord, readyCourses } from "@/lib/courses/progressView";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";

/** Главная: текущий шаг и карточки настоящих курсов. */
export function HomePage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const { completed } = progress;
  const currentIndex = currentLessonIndex(completed);
  const current = lessons[currentIndex]!;
  const currentCourse = courses.find((c) => c.id === current.course)!;
  const stat = courseStat(currentCourse.id, completed);
  const started = completed.some((s) => lessons.some((l) => l.slug === s));
  const allDone = lessons.every((l) => completed.includes(l.slug));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 pt-3 sm:px-8">
      <section
        aria-labelledby="hero-title"
        className={`flex items-end gap-2 overflow-hidden rounded-[28px] border border-[#f0d2a4] bg-[#ffe7c2] px-5 pt-5 pb-4 shadow-[0_10px_24px_rgba(196,132,58,0.12)] ${
          hydrated ? "" : "opacity-0"
        }`}
      >
        <div className="relative z-10 min-w-0 flex-1 pb-1">
          <p className="inline-flex rounded-full bg-[#fff6e8] px-3 py-1 text-[13px] font-bold text-ink">Твой шаг</p>
          <h1 id="hero-title" className="course-title mt-3 text-[1.55rem] leading-[1.12] font-extrabold text-ink sm:text-[2.35rem]">
            {allDone ? "Все уроки пройдены" : started ? "Продолжить урок" : "Начать первый урок"}
          </h1>
          <p className="course-title mt-2 text-[15px] leading-snug font-medium text-ink">
            {cardTitle(currentCourse)} · Урок {current.number} из {stat.total}
          </p>
          <Link
            href={`/learn/${current.slug}`}
            className="mt-4 inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-route px-5 py-2.5 text-[16px] font-bold text-on-accent shadow-[0_6px_0_#d97212]"
          >
            {started && !allDone ? "Открыть →" : "Начать →"}
          </Link>
        </div>
        <FoxHero className="pointer-events-none h-[118px] w-[118px] shrink-0 sm:h-[168px] sm:w-[180px]" />
      </section>

      <section aria-labelledby="courses-title">
        <h2 id="courses-title" className="sr-only">
          Курсы
        </h2>
        <ul className="grid grid-cols-2 gap-3 max-[340px]:grid-cols-1">
          {readyCourses().map((course) => {
            const s = courseStat(course.id, completed);
            const tone = COURSE_CARD_TONE[course.id] ?? { bg: "#fff1dc", border: "#f0d9b4" };
            const countLabel = `${s.total} ${lessonWord(s.total)}`;
            return (
              <li key={course.id}>
                <Link
                  href={`/obuchenie/#${course.id}`}
                  className="relative flex min-h-[124px] flex-col justify-end overflow-hidden rounded-[24px] border px-3.5 pt-12 pb-3.5 shadow-[0_8px_18px_rgba(92,64,48,0.06)]"
                  style={{ background: tone.bg, borderColor: tone.border }}
                >
                  <span className="absolute top-2 right-2">
                    <CourseArt courseId={course.id} />
                  </span>
                  <span className="course-title relative z-10 text-[16px] leading-tight font-extrabold text-ink">
                    {cardTitle(course)}
                  </span>
                  <span className="relative z-10 mt-1 text-[13px] font-semibold text-ink">
                    {hydrated && s.done > 0 ? `${s.done} из ${s.total}` : countLabel} ›
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="pt-1 text-[13px] leading-relaxed text-muted">
        Прогресс хранится только в этом браузере и никуда не отправляется.
      </p>
    </main>
  );
}
