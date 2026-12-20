"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { courseLessons, lessons } from "@/content/lessons/catalog";
import { courses } from "@/content/courses";
import { cardTitle, courseStat } from "@/lib/courses/progressView";
import { currentLessonIndex, isLessonOpen } from "@/lib/lessons/access";
import { useMotivation } from "@/lib/motivation/useMotivation";
import { useHydrated } from "@/lib/progress/useProgress";

type Props = {
  courseId: string;
  completed: string[];
  onBack: () => void;
};

function LockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="#5c4738" strokeWidth="2" />
      <path d="M8 11 V8 a4 4 0 0 1 8 0 v3" fill="none" stroke="#5c4738" strokeWidth="2" />
    </svg>
  );
}

/** Вертикальная карта уроков раздела CQ-054. */
export function LessonMap({ courseId, completed, onBack }: Props) {
  const hydrated = useHydrated();
  const motivation = useMotivation();
  const course = courses.find((c) => c.id === courseId) ?? courses[0]!;
  const items = courseLessons(course.id);
  const stat = courseStat(course.id, completed);
  const pct = stat.total ? Math.round((stat.done / stat.total) * 100) : 0;
  const currentGlobal = currentLessonIndex(completed);
  const currentSlug = lessons[currentGlobal]?.course === course.id ? lessons[currentGlobal]?.slug : items.find((l) => !completed.includes(l.slug))?.slug;
  const currentRef = useRef<HTMLLIElement>(null);
  const [lockHint, setLockHint] = useState<string | null>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [courseId, currentSlug]);

  return (
    <section aria-labelledby="map-title" className="flex flex-col gap-4 pb-20">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Назад к курсам"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-2xl"
          >
            ←
          </button>
          <h2 id="map-title" className="course-title min-w-0 text-[1.35rem] leading-tight font-extrabold">
            {cardTitle(course)}
          </h2>
        </div>
        <div>
          <p className="text-[15px] font-semibold text-ink">
            Пройдено {hydrated ? stat.done : 0} из {stat.total} · {hydrated ? pct : 0}%
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-deep" aria-hidden="true">
            <div className="h-full rounded-full bg-route" style={{ width: `${hydrated ? pct : 0}%` }} />
          </div>
        </div>
        <p className="inline-flex min-h-11 items-center gap-3 self-start rounded-2xl border border-line bg-surface px-3 py-2 text-[15px] font-semibold">
          <span>{hydrated ? motivation.xp : 0} XP</span>
          <span aria-hidden="true">·</span>
          <span>
            {hydrated ? motivation.streakCount : 0}{" "}
            {motivation.streakCount === 1 ? "день" : "дн."} подряд
          </span>
        </p>
      </header>

      {lockHint && (
        <p role="status" className="rounded-2xl bg-raised px-4 py-3 text-[15px] leading-relaxed">
          {lockHint}
        </p>
      )}

      <ol className="relative mx-auto flex w-full max-w-md flex-col gap-5 px-6">
        {items.map((lesson, k) => {
          const index = lessons.findIndex((l) => l.slug === lesson.slug);
          const done = completed.includes(lesson.slug);
          const open = isLessonOpen(index, completed);
          const current = lesson.slug === currentSlug && !done;
          const started = motivation.warmupProgress.some((id) => id === lesson.slug || id.startsWith(`${lesson.slug}:`));
          const prev = items[k - 1];
          const node = (
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[22px] text-lg font-extrabold shadow-[0_6px_0_rgba(46,30,20,0.12)] ${
                done
                  ? "bg-mint text-white"
                  : current
                    ? "bg-route text-white ring-4 ring-route/30"
                    : open
                      ? "bg-raised text-ink"
                      : "bg-deep text-muted"
              }`}
            >
              {done ? "✓" : open ? lesson.number : <LockIcon />}
            </span>
          );
          const label = (
            <span className="course-title min-w-0 text-[15px] leading-snug font-semibold">
              {lesson.title}
              {current && (
                <span className="mt-1 block text-[13px] font-bold text-sun">{started ? "Продолжить" : "Начать"}</span>
              )}
              {done && <span className="sr-only">, пройден</span>}
              {!open && <span className="sr-only">, пока закрыт</span>}
            </span>
          );
          const row = `flex min-h-14 items-center gap-3 ${k % 2 === 1 ? "flex-row-reverse text-right" : ""}`;
          return (
            <li key={lesson.slug} ref={current ? currentRef : undefined} id={`node-${lesson.slug}`}>
              {open ? (
                <Link href={`/learn/${lesson.slug}`} className={row}>
                  {node}
                  {label}
                </Link>
              ) : (
                <button
                  type="button"
                  className={`${row} w-full`}
                  onClick={() =>
                    setLockHint(
                      prev
                        ? `Сначала пройди урок «${prev.title}».`
                        : "Этот раздел откроется после предыдущего курса.",
                    )
                  }
                >
                  {node}
                  {label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
