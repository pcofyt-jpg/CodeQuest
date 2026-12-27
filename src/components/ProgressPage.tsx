"use client";

import Link from "next/link";
import { useState } from "react";
import { BackupControls } from "@/components/BackupControls";
import { BIG_COURSES, bigCourseChapters, bigCourseOfChapter, courses } from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import { bigCourseStat, cardTitle, courseStat, lessonWord } from "@/lib/courses/progressView";
import { progressStore } from "@/lib/progress/store";
import { expeditionStore } from "@/lib/expedition/store";
import { hardStore } from "@/lib/lessons/hard";
import { motivationStore } from "@/lib/motivation/store";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { useMotivation } from "@/lib/motivation/useMotivation";

/** Прогресс только из localStorage этого браузера — без аккаунтов и сервера. */
export function ProgressPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const [confirmReset, setConfirmReset] = useState(false);
  const { completed } = progress;
  const motivation = useMotivation();
  const doneCount = completed.filter((s) => lessons.some((l) => l.slug === s)).length;
  const current = lessons[currentLessonIndex(completed)]!;
  const currentCourse = courses.find((c) => c.id === current.course)!;
  const currentBig = bigCourseOfChapter(currentCourse.id);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 pb-16 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Прогресс</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Здесь видно, что уже пройдено. Прогресс хранится только в этом браузере, аккаунта нет. Если спросить
          ИИ-наставника, код урока и текст ошибки отправятся во внешний ИИ-сервис.
        </p>
      </div>

      <section className={`rounded-[28px] border border-[#f0d2a4] bg-[#ffe7c2] p-5 ${hydrated ? "" : "opacity-0"}`}>
        <p className="text-sm font-bold">Пройдено уроков</p>
        <p className="mt-1 text-[2rem] leading-none font-extrabold">
          {hydrated ? doneCount : 0} из {lessons.length}
        </p>
        <p className="course-title mt-3 text-[15px] font-medium">
          Сейчас: {currentBig.shortTitle} · {cardTitle(currentCourse)} · урок {current.number}
        </p>
        <p className="mt-2 text-[15px] font-semibold">
          {hydrated ? motivation.xp : 0} XP · {hydrated ? motivation.streakCount : 0} дн. подряд
        </p>
        <Link
          href={`/learn/${current.slug}`}
          className="btn-primary mt-4 inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-5 py-2.5 text-[16px] font-extrabold text-white"
        >
          {doneCount === 0 ? "Начать →" : "Открыть →"}
        </Link>
      </section>

      <Link href="/vzroslomu/" className="flex min-h-11 flex-col rounded-3xl border border-line bg-surface p-5">
        <span className="text-lg font-extrabold">Показать взрослому</span>
        <span className="mt-1 text-[15px] text-muted">Одна страница: что пройдено, где было трудно и о чём спросить.</span>
      </Link>

      <div className={`flex flex-col gap-5 ${hydrated ? "" : "opacity-0"}`}>
        {BIG_COURSES.map((big) => {
          const bigS = bigCourseStat(big.id, completed);
          const bigPct = bigS.total ? Math.round((bigS.done / bigS.total) * 100) : 0;
          const chapters = bigCourseChapters(big.id);
          return (
            <section
              key={big.id}
              className="flex flex-col gap-3 rounded-[26px] border border-line bg-surface p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="course-title text-[1.2rem] font-extrabold text-ink">{big.title}</h2>
                <span className="text-sm font-bold text-ink">
                  {bigS.done} из {bigS.total} {lessonWord(bigS.total)} ({bigPct}%)
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-deep" aria-hidden="true">
                <div className="h-full rounded-full bg-route" style={{ width: `${bigPct}%` }} />
              </div>
              <ul className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {chapters.map((chapter, idx) => {
                  const s = courseStat(chapter.id, completed);
                  const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
                  return (
                    <li key={chapter.id} className="rounded-2xl border border-line bg-paper p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="course-title text-sm font-bold">
                          {idx + 1}. {cardTitle(chapter)}
                        </span>
                        <span className="text-xs font-semibold text-muted">
                          {s.done} / {s.total}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-deep" aria-hidden="true">
                        <div className="h-full rounded-full bg-route" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <footer className="text-sm leading-relaxed text-muted">
        {hydrated && <BackupControls />}
        {hydrated && (doneCount + Object.keys(progress.drafts).length > 0 || motivationStore.hasStoredData()) && (
          <div className="mt-3">
            {confirmReset ? (
              <span className="flex flex-wrap items-center gap-2">
                <span>Удалить весь прогресс и код из этого браузера?</span>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center font-semibold text-coral"
                  onClick={() => {
                    progressStore.resetAll();
                    motivationStore.resetAll();
                    hardStore.resetAll();
                    expeditionStore.resetAll();
                    setConfirmReset(false);
                  }}
                >
                  Удалить
                </button>
                <button type="button" className="inline-flex min-h-11 items-center font-semibold text-ink" onClick={() => setConfirmReset(false)}>
                  Оставить
                </button>
              </span>
            ) : (
              <button type="button" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" onClick={() => setConfirmReset(true)}>
                Начать маршрут заново
              </button>
            )}
          </div>
        )}
      </footer>
    </main>
  );
}
