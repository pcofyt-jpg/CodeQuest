"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CourseArt } from "@/components/art/CourseArt";
import {
  BIG_COURSES,
  bigCourseChapters,
  bigCourseOfChapter,
  courses,
  type BigCourseId,
  type Course,
} from "@/content/courses";
import { lessons } from "@/content/lessons/catalog";
import {
  bigCourseNextLesson,
  bigCourseStat,
  cardTitle,
  chapterWord,
  courseStat,
  lessonWord,
} from "@/lib/courses/progressView";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { controlStore, isPassed, type ControlResult } from "@/lib/control/store";
import { LessonMap } from "@/components/learn/LessonMap";

const EMPTY_CONTROL: Record<string, ControlResult> = {};

function readHash(): string | null {
  const hash = window.location.hash.replace("#", "");
  return hash || null;
}

function subscribeHash(onStoreChange: () => void) {
  window.addEventListener("hashchange", onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  return () => {
    window.removeEventListener("hashchange", onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
  };
}

function pushHash(id: string) {
  history.pushState(null, "", `#${id}`);
  window.dispatchEvent(new Event("hashchange"));
}


/** Раздел «Обучение»: два больших сквозных курса и главы внутри них. */
export function LearningPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const control = useSyncExternalStore(controlStore.subscribe, controlStore.getAll, () => EMPTY_CONTROL);
  const { completed } = progress;
  const hash = useSyncExternalStore(subscribeHash, readHash, () => null);

  const hashBig: BigCourseId | null = hash === "web" || hash === "python" ? hash : null;
  const chapterKey = hash?.startsWith("chapter-") ? hash.slice("chapter-".length) : hash;
  const hashChapter: string | null =
    !hashBig && chapterKey && courses.some((c) => c.id === chapterKey) ? chapterKey : null;

  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [selectedBig, setSelectedBig] = useState<BigCourseId>("web");

  const activeBigId: BigCourseId = hashBig ?? selectedBig;
  const activeBig = BIG_COURSES.find((b) => b.id === activeBigId) ?? BIG_COURSES[0]!;
  const chapters = bigCourseChapters(activeBig.id);

  const mapCourseId = selectedChapter ?? hashChapter;
  const doneCount = completed.filter((s) => lessons.some((l) => l.slug === s)).length;

  const statusOf = (c: Course): string => {
    if (c.status === "soon") return "Скоро";
    const s = courseStat(c.id, completed);
    if (s.done === s.total) return "Пройдено";
    if (s.done > 0) return `Идёт · ${s.done} из ${s.total}`;
    if (s.open) return "Открыто";
    const needed = [...(c.requires ? [c.requires] : []), ...(c.requiresAll ?? [])]
      .map((id) => courses.find((x) => x.id === id))
      .filter((x): x is Course => !!x);
    return needed.length ? `После: ${needed.map(cardTitle).join(" и ")}` : "Закрыто";
  };

  if (mapCourseId) {
    const parentBig = bigCourseOfChapter(mapCourseId);
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 pb-20 sm:px-8">
        <LessonMap
          courseId={mapCourseId}
          completed={completed}
          onBack={() => {
            setSelectedChapter(null);
            setSelectedBig(parentBig.id);
            pushHash(parentBig.id);
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-3 pb-20 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Обучение</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Два сквозных курса от начала до конца. Внутри каждого — главы по порядку, уроки переходят один за другим.
        </p>
      </div>

      {hydrated && doneCount === 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-4">
          <p className="text-[16px] leading-relaxed">
            <b>Уже делал сайты?</b> Пройди входную проверку — 10 вопросов. Если ответишь на 8, откроются следующие главы.
          </p>
          <Link href="/proverka/" className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 py-2 font-semibold">
            Входная проверка
          </Link>
        </section>
      )}

      <section aria-label="Выбор курса">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" role="tablist" aria-label="Большие курсы">
          {BIG_COURSES.map((big) => {
            const s = bigCourseStat(big.id, completed);
            const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
            const isActive = big.id === activeBig.id;
            const nextL = bigCourseNextLesson(big.id, completed);
            const isFinished = s.done === s.total && s.total > 0;
            return (
              <div
                key={big.id}
                id={`track-${big.id}`}
                className={`flex flex-col justify-between rounded-[26px] border p-4 transition-shadow sm:p-5 ${
                  isActive ? "ring-2 ring-route shadow-[0_12px_26px_rgba(92,64,48,0.10)]" : "opacity-90"
                }`}
                style={{ background: big.tone.bg, borderColor: big.tone.border }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedBig(big.id);
                    pushHash(big.id);
                  }}
                  className="flex w-full items-start justify-between gap-3 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex rounded-full bg-white/85 px-2.5 py-0.5 text-[12px] font-bold text-ink">
                      {big.chapterIds.length} {chapterWord(big.chapterIds.length)} · {s.total} {lessonWord(s.total)}
                    </span>
                    <h2 className="course-title mt-2 text-[1.2rem] leading-tight font-extrabold text-ink sm:text-[1.35rem]">
                      {big.title}
                    </h2>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-ink/85">{big.description}</p>
                  </div>
                  <span className="shrink-0">
                    <CourseArt courseId={big.artId} />
                  </span>
                </button>

                <div className={`mt-4 ${hydrated ? "" : "opacity-0"}`}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px] font-bold text-ink">
                    <span>{isFinished ? "Курс пройден" : `Пройдено ${pct}%`}</span>
                    <span>
                      {s.done} из {s.total} {lessonWord(s.total)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/80" aria-hidden="true">
                    <div className="h-full rounded-full bg-route" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/learn/${nextL.slug}`}
                      className="btn-primary inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-5 py-2 text-[15px] font-extrabold text-white"
                    >
                      {s.done > 0 && !isFinished ? "Продолжить →" : isFinished ? "Повторить →" : "Начать →"}
                    </Link>
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBig(big.id);
                          pushHash(big.id);
                        }}
                        className="inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white/80 px-4 py-2 text-[14px] font-bold text-ink"
                      >
                        Показать главы
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="chapters-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="chapters-heading" className="text-[1.35rem] font-extrabold text-ink">
            Главы курса «{activeBig.title}»
          </h2>
          <span className="text-sm font-semibold text-muted">
            {chapters.length} {chapterWord(chapters.length)} по порядку
          </span>
        </div>

        <ol className="flex flex-col gap-3">
          {chapters.map((chapter, idx) => {
            const s = courseStat(chapter.id, completed);
            const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
            const status = hydrated ? statusOf(chapter) : "";
            const passedControl = isPassed(control[chapter.id]);
            const canCert = s.total > 0 && s.done === s.total && Boolean(chapter.skills);
            return (
              <li
                key={chapter.id}
                id={chapter.id}
                className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-4 shadow-[0_6px_16px_rgba(92,64,48,0.04)] sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-paper px-2.5 py-0.5 text-xs font-extrabold text-muted">
                        Глава {idx + 1}
                      </span>
                      {status && (
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            s.done === s.total && s.total > 0
                              ? "bg-[#e3f5ea] text-[#1d6f42]"
                              : s.open
                                ? "bg-[#fff2d9] text-ink"
                                : "bg-paper text-muted"
                          }`}
                        >
                          {status}
                        </span>
                      )}
                    </div>
                    <h3 className="course-title mt-1.5 text-[1.15rem] leading-snug font-extrabold text-ink">
                      {cardTitle(chapter)}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-muted">{chapter.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChapter(chapter.id);
                        pushHash(chapter.id === "python" ? "chapter-python" : chapter.id);
                      }}
                      className="inline-flex min-h-11 items-center rounded-2xl border border-line-strong bg-paper px-4 py-2 text-[14px] font-bold text-ink hover:bg-raised"
                    >
                      Уроки ({s.total}) →
                    </button>
                  </div>
                </div>

                <div className={`flex flex-col gap-2 ${hydrated ? "" : "opacity-0"}`}>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted">
                    <span>
                      {s.done} из {s.total} {lessonWord(s.total)}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-deep" aria-hidden="true">
                    <div className="h-full rounded-full bg-route" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {chapter.skills && (
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-sm font-semibold">
                    <Link
                      href={`/kontrolnaya/?kurs=${chapter.id}`}
                      className="inline-flex min-h-10 items-center text-ink underline underline-offset-4"
                    >
                      {passedControl ? "Контрольная пройдена ✓" : "Контрольная миссия"}
                    </Link>
                    {canCert && (
                      <Link
                        href={`/sertifikat/?kurs=${chapter.id}`}
                        className="inline-flex min-h-10 items-center text-route underline underline-offset-4"
                      >
                        Сертификат
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
