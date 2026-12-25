"use client";

import Link from "next/link";
import { useState } from "react";
import { BackupControls } from "@/components/BackupControls";
import { courses } from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import { cardTitle, courseStat, lessonWord, readyCourses } from "@/lib/courses/progressView";
import { progressStore } from "@/lib/progress/store";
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

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Прогресс</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Здесь видно, что уже пройдено в этом браузере. Аккаунта нет. Прогресс хранится только в этом браузере. Если спросить ИИ-наставника, код урока, задание и текст ошибки или непройденных проверок отправятся во внешний ИИ-сервис.
        </p>
      </div>

      <section className={`rounded-[28px] border border-[#f0d2a4] bg-[#ffe7c2] p-5 ${hydrated ? "" : "opacity-0"}`}>
        <p className="text-sm font-bold">Пройдено уроков</p>
        <p className="mt-1 text-[2rem] leading-none font-extrabold">
          {hydrated ? doneCount : 0} из {lessons.length}
        </p>
        <p className="course-title mt-3 text-[15px] font-medium">
          Сейчас: {cardTitle(currentCourse)} · урок {current.number}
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

      <ul className={`flex flex-col gap-3 ${hydrated ? "" : "opacity-0"}`}>
        {readyCourses().map((course) => {
          const s = courseStat(course.id, completed);
          const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
          return (
            <li key={course.id} className="rounded-3xl border border-line bg-surface p-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="course-title font-extrabold">{cardTitle(course)}</span>
                <span className="text-sm font-semibold text-ink">
                  {s.done} из {s.total} {lessonWord(s.total)}
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-deep" aria-hidden="true">
                <div className="h-full rounded-full bg-route" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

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
