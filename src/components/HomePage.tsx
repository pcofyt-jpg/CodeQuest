"use client";

import Link from "next/link";
import { CourseArt } from "@/components/art/CourseArt";
import { FoxHero } from "@/components/art/FoxHero";
import { courses } from "@/content/courses";
import { templates } from "@/content/templates";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import { cardTitle, COURSE_CARD_TONE, courseStat, lessonWord, readyCourses, templateWord } from "@/lib/courses/progressView";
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
  const templateCount = templates.length;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-2 sm:px-8">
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
            {cardTitle(currentCourse)} · Урок {current.number} из {stat.total}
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
        <h2 id="courses-title" className="sr-only">
          Курсы
        </h2>
        <ul className="grid grid-cols-2 gap-2.5">
          {readyCourses().map((course) => {
            const s = courseStat(course.id, completed);
            const tone = COURSE_CARD_TONE[course.id] ?? { bg: "#fff1dc", border: "#f0d9b4" };
            const countLabel = `${s.total} ${lessonWord(s.total)}`;
            return (
              <li key={course.id}>
                <Link
                  href={`/obuchenie/#${course.id}`}
                  className="relative flex min-h-[118px] flex-col justify-end overflow-hidden rounded-[22px] border px-2.5 pt-[58px] pb-2.5 shadow-[0_8px_18px_rgba(92,64,48,0.06)] max-[360px]:min-h-[112px] max-[360px]:pt-[54px]"
                  style={{ background: tone.bg, borderColor: tone.border }}
                >
                  <span className="absolute top-1 right-1">
                    <CourseArt courseId={course.id} />
                  </span>
                  <span className="course-title relative z-10 text-[14px] leading-tight font-extrabold text-ink max-[360px]:text-[13px] sm:text-[16px]">
                    {cardTitle(course)}
                  </span>
                  <span className="relative z-10 mt-1 text-[12px] font-semibold text-ink sm:text-[13px]">
                    {hydrated && s.done > 0 ? `${s.done} из ${s.total}` : countLabel} ›
                  </span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/proekty/"
              className="relative flex min-h-[118px] flex-col justify-end overflow-hidden rounded-[22px] border border-[#f0d9b4] bg-[#fff1dc] px-2.5 pt-[58px] pb-2.5 shadow-[0_8px_18px_rgba(92,64,48,0.06)] max-[360px]:min-h-[112px] max-[360px]:pt-[54px]"
            >
              <span className="absolute top-1 right-1">
                <CourseArt courseId="proekty" />
              </span>
              <span className="course-title relative z-10 text-[14px] leading-tight font-extrabold text-ink max-[360px]:text-[13px] sm:text-[16px]">
                Проекты
              </span>
              <span className="relative z-10 mt-1 text-[12px] font-semibold text-ink sm:text-[13px]">
                {templateCount} {templateWord(templateCount)} ›
              </span>
            </Link>
          </li>
        </ul>
      </section>

      <p className="pt-1 text-[13px] leading-relaxed text-muted">
        Прогресс хранится только в этом браузере. Если спросить ИИ-наставника, код урока, задание и текст ошибки или непройденных проверок отправятся во внешний ИИ-сервис.
      </p>
    </main>
  );
}
