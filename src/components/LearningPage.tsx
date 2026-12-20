"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { PROJECT_COURSES, courseLabel, courses, type Course } from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex, isLessonOpen } from "@/lib/lessons/access";
import { cardTitle, courseStat, lessonWord } from "@/lib/courses/progressView";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { controlStore, isPassed, type ControlResult } from "@/lib/control/store";

const EMPTY_CONTROL = {};

function readHashCourse(): string | null {
  const hash = window.location.hash.replace("#", "");
  return courses.some((c) => c.id === hash) ? hash : null;
}

/** Раздел «Обучение»: все настоящие курсы и список уроков выбранного курса. */
export function LearningPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const control = useSyncExternalStore(controlStore.subscribe, controlStore.getAll, () => EMPTY_CONTROL);
  const { completed } = progress;
  const currentIndex = currentLessonIndex(completed);
  const current = lessons[currentIndex]!;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hashCourse = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("hashchange", onStoreChange);
      return () => window.removeEventListener("hashchange", onStoreChange);
    },
    readHashCourse,
    () => null,
  );

  const selected = courses.find((c) => c.id === (selectedId ?? hashCourse ?? current.course)) ?? courses[0]!;
  const stages = lessons.map((l, i) => ({ l, i })).filter((x) => x.l.course === selected.id);
  const selStat = courseStat(selected.id, completed);
  const doneCount = completed.filter((s) => lessons.some((l) => l.slug === s)).length;

  const statusOf = (c: Course): string => {
    if (c.status === "soon") return "Скоро";
    const s = courseStat(c.id, completed);
    if (s.done === s.total) return "Пройдено";
    if (s.done > 0) return `Идёт · ${s.done} из ${s.total}`;
    if (s.open) return "Открыто";
    const req = courses.find((x) => x.id === c.requires);
    return req ? `После: ${cardTitle(req)}` : "Закрыто";
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Обучение</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Выбери курс и открой урок. Уроки внутри курса идут по порядку.
        </p>
      </div>

      {hydrated && doneCount === 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-4">
          <p className="text-[16px] leading-relaxed">
            <b>Уже делал сайты?</b> Пройди входную проверку — 10 вопросов. Если ответишь на 8, начнёшь сразу с практикума и курса 2.
          </p>
          <Link href="/proverka/" className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 py-2 font-semibold">
            Входная проверка
          </Link>
        </section>
      )}

      <ul className="grid grid-cols-2 gap-3 max-[340px]:grid-cols-1">
        {courses
          .filter((c) => c.status === "ready")
          .map((c) => {
            const s = courseStat(c.id, completed);
            const active = c.id === selected.id;
            return (
              <li key={c.id} id={c.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(c.id)}
                  className={`flex min-h-11 flex-1 flex-col items-start gap-1.5 rounded-3xl border bg-surface p-4 text-left ${
                    active ? "border-route" : "border-line"
                  }`}
                >
                  <span className="text-[12px] font-bold tracking-wide text-muted uppercase">
                    {c.step ? `Шаг ${c.step} · ` : ""}
                    {courseLabel(c)}
                  </span>
                  <span className="course-title text-[17px] leading-tight font-extrabold">{cardTitle(c)}</span>
                  {hydrated && <span className="text-sm font-semibold text-ink">{statusOf(c)}</span>}
                  <span className="text-sm text-muted">
                    {s.total} {lessonWord(s.total)}
                  </span>
                </button>
                {hydrated && c.skills && s.done === s.total && (
                  <Link
                    href={
                      isPassed((control as Record<string, ControlResult>)[c.id])
                        ? `/sertifikat/?kurs=${c.id}`
                        : `/kontrolnaya/?kurs=${c.id}`
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-raised px-3 py-2 text-center text-sm font-semibold"
                  >
                    {isPassed((control as Record<string, ControlResult>)[c.id]) ? "Получить сертификат курса" : "Контрольная миссия"}
                  </Link>
                )}
              </li>
            );
          })}
      </ul>

      <section aria-labelledby="stages-title" className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="stages-title" className="course-title text-xl font-bold">
            {selected.title}
          </h2>
          {hydrated && (
            <span className="text-sm font-semibold text-ink">
              Пройдено {selStat.done} из {selStat.total}
            </span>
          )}
        </div>
        <p className="text-[15px] text-muted">{selected.description}</p>
        <ol className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${hydrated ? "" : "opacity-0"}`}>
          {stages.map(({ l, i }) => {
            const done = completed.includes(l.slug);
            const open = isLessonOpen(i, completed);
            const isCurrent = i === currentIndex && !done;
            const tag = l.track === "practice" && PROJECT_COURSES.includes(l.course);
            const inner = (
              <>
                <span
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                    done ? "bg-route text-on-accent" : isCurrent ? "bg-raised text-ink" : open ? "bg-deep text-ink" : "bg-deep text-muted"
                  }`}
                >
                  {done ? "✓" : l.number}
                </span>
                <span className="course-title min-w-0 text-[15px] leading-snug">
                  <span className="sr-only">Урок {l.number}: </span>
                  {l.title}
                  {tag && <span className="ml-1.5 align-middle text-[11px] text-muted">тренировка</span>}
                  {done && <span className="sr-only"> (пройден)</span>}
                  {!open && <span className="sr-only"> (пока закрыт)</span>}
                </span>
              </>
            );
            const box = `flex min-h-11 items-center gap-3 rounded-2xl border p-3 ${
              isCurrent ? "border-route bg-raised" : open ? "border-line bg-paper" : "border-line/60 bg-deep/40 text-muted"
            }`;
            return (
              <li key={l.slug}>
                {open ? (
                  <Link href={`/learn/${l.slug}`} className={box}>
                    {inner}
                  </Link>
                ) : (
                  <div className={box}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
