"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/CourseArt";
import { FoxHero } from "@/components/art/FoxHero";
import { BIG_COURSES, bigCourseOfChapter, courses } from "@/content/courses";
import { templates } from "@/content/templates";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import {
  bigCourseNextLesson,
  bigCourseStat,
  cardTitle,
  chapterWord,
  courseStat,
  lessonWord,
  templateWord,
} from "@/lib/courses/progressView";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";

/** Главная: текущий шаг и два больших сквозных курса. */
export function HomePage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const { completed } = progress;
  const currentIndex = currentLessonIndex(completed);
  const current = lessons[currentIndex]!;
  const currentCourse = courses.find((c) => c.id === current.course)!;
  const currentBig = bigCourseOfChapter(currentCourse.id);
  const stat = courseStat(currentCourse.id, completed);
  const started = completed.some((s) => lessons.some((l) => l.slug === s));
  const allDone = lessons.every((l) => completed.includes(l.slug));
  const templateCount = templates.length;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-2 pb-16 sm:px-8">
      <section
        aria-labelledby="hero-title"
        className={`flex items-end gap-2 overflow-hidden rounded-[28px] border border-[#f2d8ae] bg-[#fff0d4] px-4 pt-4 pb-4 shadow-[0_10px_24px_rgba(196,132,58,0.12)] sm:px-5 ${
          hydrated ? "" : "opacity-0"
        }`}
      >
        <div className="relative z-10 min-w-0 flex-1 pb-1">
          <p className="inline-flex rounded-full bg-[#fff6e8] px-3 py-1 text-[13px] font-bold text-ink">Твой шаг</p>
          <h1 id="hero-title" className="course-title mt-3 text-[1.5rem] leading-[1.12] font-extrabold text-ink sm:text-[2.35rem]">
            {allDone ? "Все уроки пройдены" : started ? "Продолжить урок" : "Начать первый урок"}
          </h1>
          <p className="course-title mt-2 text-[15px] leading-snug font-medium text-ink">
            {currentBig.shortTitle} · {cardTitle(currentCourse)} · Урок {current.number} из {stat.total}
          </p>
          <Link
            href={`/learn/${current.slug}`}
            className="btn-primary mt-4 inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-5 py-2.5 text-[16px] font-extrabold text-white"
          >
            {started && !allDone ? "Открыть →" : "Начать →"}
          </Link>
        </div>
        <FoxHero className="pointer-events-none h-[112px] w-[112px] shrink-0 max-[340px]:h-[96px] max-[340px]:w-[96px] sm:h-[152px] sm:w-[160px]" />
      </section>

      <section aria-labelledby="courses-title">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="courses-title" className="text-[1.25rem] font-extrabold text-ink sm:text-[1.4rem]">
            Два больших курса
          </h2>
          <Link href="/obuchenie/" className="text-sm font-bold text-ink underline underline-offset-4">
            Все главы →
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {BIG_COURSES.map((big) => {
            const s = bigCourseStat(big.id, completed);
            const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
            const nextL = bigCourseNextLesson(big.id, completed);
            const isFinished = s.done === s.total && s.total > 0;
            return (
              <li
                key={big.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border p-4 shadow-[0_10px_22px_rgba(92,64,48,0.07)] sm:p-5"
                style={{ background: big.tone.bg, borderColor: big.tone.border }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex rounded-full bg-white/80 px-2.5 py-0.5 text-[12px] font-bold text-ink">
                      {big.chapterIds.length} {chapterWord(big.chapterIds.length)} · {s.total} {lessonWord(s.total)}
                    </p>
                    <h3 className="course-title mt-2 text-[1.25rem] leading-tight font-extrabold text-ink sm:text-[1.4rem]">
                      {big.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink/85 sm:text-[15px]">{big.description}</p>
                  </div>
                  <span className="shrink-0">
                    <CourseArt courseId={big.artId} />
                  </span>
                </div>

                <div className={`mt-4 ${hydrated ? "" : "opacity-0"}`}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px] font-bold text-ink">
                    <span>{isFinished ? "Курс пройден" : s.done > 0 ? "Прогресс" : "Можно начинать"}</span>
                    <span>
                      {s.done} из {s.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/75" aria-hidden="true">
                    <div className="h-full rounded-full bg-route transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/learn/${nextL.slug}`}
                      className="btn-primary inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-5 py-2 text-[15px] font-extrabold text-white"
                    >
                      {s.done > 0 && !isFinished ? "Продолжить →" : isFinished ? "Повторить →" : "Начать →"}
                    </Link>
                    <Link
                      href={`/obuchenie/#${big.id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white/80 px-4 py-2 text-[14px] font-bold text-ink"
                    >
                      Открыть главы
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Мои проекты">
        <Link
          href="/proekty/"
          className="relative flex min-h-[104px] items-center justify-between gap-3 overflow-hidden rounded-[22px] border border-[#cde0f5] bg-[#e8f2fc] px-4 py-3.5 shadow-[0_8px_18px_rgba(92,64,48,0.06)] sm:px-5"
        >
          <div className="min-w-0">
            <span className="course-title block text-[17px] leading-tight font-extrabold text-ink">Мои проекты</span>
            <span className="mt-1 block text-[14px] font-semibold text-ink/75">
              Песочница и {templateCount} {templateWord(templateCount)} для своих идей
            </span>
          </div>
          <span className="shrink-0">
            <CourseArt courseId="proekty" />
          </span>
        </Link>
      </section>
    </main>
  );
}
