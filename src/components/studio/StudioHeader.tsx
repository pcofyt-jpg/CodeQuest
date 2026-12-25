"use client";

import Link from "next/link";
import { lessons } from "@/content/lessons/catalog";
import { isLessonOpen } from "@/lib/lessons/access";
import { nextLessonInBigCourse, prevLessonInBigCourse } from "@/lib/courses/progressView";
import { Logo } from "@/components/Logo";


type Props = {
  currentIndex: number;
  completed: string[];
  onOpenGlossary?: () => void;
};

export function StudioHeader({ currentIndex, completed, onOpenGlossary }: Props) {
  // В шапке — маршрут текущего курса.
  const course = lessons[currentIndex]?.course;
  const items = lessons.map((l, i) => ({ l, i })).filter((x) => x.l.course === course);
  const posInCourse = items.findIndex((x) => x.i === currentIndex);
  const currentSlug = lessons[currentIndex]?.slug ?? "";
  const prev = prevLessonInBigCourse(currentSlug);
  const next = nextLessonInBigCourse(currentSlug);
  const nextIdx = next ? lessons.findIndex((l) => l.slug === next.slug) : -1;
  const nextOpen = next && nextIdx >= 0 ? isLessonOpen(nextIdx, completed) : false;

  return (
    <header className="flex w-full min-w-0 max-w-[100dvw] items-center gap-2 overflow-x-clip border-b border-line bg-surface px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 sm:gap-3 sm:px-4">
      <Link
        href="/"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl text-ink hover:bg-paper"
        aria-label="Назад — к маршруту"
      >
        ←
      </Link>
      <Link
        href="/"
        className="flex min-h-11 shrink-0 items-center rounded-lg max-[340px]:[&_.logo-wordmark]:hidden"
        aria-label="CodeQuest — к маршруту"
      >
        <Logo />
      </Link>

      <nav aria-label="Маршрут уроков" className="hidden min-w-0 flex-1 justify-center md:flex">
        <ol className="flex items-center">
          {items.map(({ l, i }, k) => {
            const done = completed.includes(l.slug);
            const open = isLessonOpen(i, completed);
            const current = i === currentIndex;
            const node = (
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                  current
                    ? "bg-sun text-on-accent ring-4 ring-sun/25"
                    : done
                      ? "bg-route text-on-accent"
                      : open
                        ? "border-2 border-route bg-surface text-route"
                        : "border-2 border-dashed border-line bg-surface text-muted"
                }`}
              >
                {done && !current ? "✓" : l.number}
              </span>
            );
            return (
              <li key={l.slug} className="flex items-center">
                {k > 0 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 w-2 lg:w-4 ${completed.includes(lessons[i - 1]!.slug) ? "bg-route" : "bg-line"}`}
                  />
                )}
                {open ? (
                  <Link
                    href={`/learn/${l.slug}`}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Урок ${l.number}: ${l.title}${done ? ", пройден" : ""}`}
                    title={l.title}
                    className="rounded-full"
                  >
                    {node}
                  </Link>
                ) : (
                  <span aria-label={`Урок ${l.number} пока закрыт`} title="Откроется после предыдущего урока">
                    {node}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="ml-auto flex min-w-0 shrink items-center gap-0.5 sm:gap-1 md:ml-0">
        {onOpenGlossary && (
          <button
            type="button"
            onClick={onOpenGlossary}
            className="mr-1 inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line px-2 py-2 text-sm font-semibold text-ink hover:bg-paper sm:px-3"
          >
            Шпаргалка
          </button>
        )}
        <span className="mr-1 hidden text-sm font-semibold whitespace-nowrap text-muted sm:inline md:hidden">
          {posInCourse + 1} / {items.length}
        </span>
        {prev ? (
          <Link
            href={`/learn/${prev.slug}`}
            aria-label={`Предыдущий урок: ${prev.title}`}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-ink hover:bg-paper"
          >
            ‹
          </Link>
        ) : (
          <span aria-hidden="true" className="h-11 w-11" />
        )}
        {next && nextOpen ? (
          <Link
            href={`/learn/${next.slug}`}
            aria-label={`Следующий урок: ${next.title}`}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-ink hover:bg-paper"
          >
            ›
          </Link>
        ) : (
          <span
            aria-label={next ? "Следующий урок откроется после проверки" : undefined}
            className="flex h-11 w-11 items-center justify-center text-xl text-line max-[360px]:hidden"
          >
            {next ? "›" : ""}
          </span>
        )}
      </div>
    </header>
  );
}
