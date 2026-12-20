"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { courseLabel, courses, type Course } from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import { currentLessonIndex } from "@/lib/lessons/access";
import { cardTitle, courseStat, lessonWord } from "@/lib/courses/progressView";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { controlStore, isPassed, type ControlResult } from "@/lib/control/store";
import { LessonMap } from "@/components/learn/LessonMap";

const EMPTY_CONTROL = {};

function readHashCourse(): string | null {
  const hash = window.location.hash.replace("#", "");
  return courses.some((c) => c.id === hash) ? hash : null;
}

function subscribeHash(onStoreChange: () => void) {
  window.addEventListener("hashchange", onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  return () => {
    window.removeEventListener("hashchange", onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
  };
}

function openCourseHash(id: string) {
  history.pushState(null, "", `#${id}`);
  window.dispatchEvent(new Event("hashchange"));
}

function clearCourseHash() {
  history.pushState(null, "", window.location.pathname);
  window.dispatchEvent(new Event("hashchange"));
}

/** Раздел «Обучение»: курсы и вертикальная карта выбранного раздела. */
export function LearningPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const control = useSyncExternalStore(controlStore.subscribe, controlStore.getAll, () => EMPTY_CONTROL);
  const { completed } = progress;
  const currentIndex = currentLessonIndex(completed);
  const current = lessons[currentIndex]!;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hashCourse = useSyncExternalStore(subscribeHash, readHashCourse, () => null);

  const mapCourseId = selectedId ?? hashCourse;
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

  if (mapCourseId) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 pb-20 sm:px-8">
        <LessonMap
          courseId={mapCourseId}
          completed={completed}
          onBack={() => {
            setSelectedId(null);
            clearCourseHash();
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 pb-20 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Обучение</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Выбери курс и открой карту уроков. Уроки внутри курса идут по порядку.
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
            return (
              <li key={c.id} id={c.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    openCourseHash(c.id);
                  }}
                  className="flex min-h-11 flex-1 flex-col items-start gap-1.5 rounded-3xl border border-line bg-surface p-4 text-left"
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
      <p className="sr-only">Сейчас открыт курс {current.course}</p>
    </main>
  );
}
