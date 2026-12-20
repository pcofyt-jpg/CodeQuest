"use client";

import Link from "next/link";

type Props = {
  courseId: string;
  step: number;
  total: number;
  coding: boolean;
  showSkip: boolean;
  onSkip?: () => void;
  onOpenGlossary?: () => void;
};

/** Верхняя полоса шагов урока: выход на карту, 1/N и «Сразу к коду». */
export function LessonTopBar({ courseId, step, total, coding, showSkip, onSkip, onOpenGlossary }: Props) {
  const pct = total ? Math.round((step / total) * 100) : 0;
  return (
    <header className="flex w-full min-w-0 items-center gap-2 border-b border-line bg-surface px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2">
      <Link
        href={`/obuchenie/#${courseId}`}
        aria-label="Закрыть и вернуться к карте"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl text-ink"
      >
        ×
      </Link>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-muted">
          {coding ? "Код" : `${step}/${total}`}
        </p>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-deep" aria-hidden="true">
          <div className="h-full rounded-full bg-route" style={{ width: `${pct}%` }} />
        </div>
      </div>
      {onOpenGlossary && (
        <button
          type="button"
          onClick={onOpenGlossary}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2 text-[13px] font-bold text-ink lg:hidden"
        >
          Шпаргалка
        </button>
      )}
      {showSkip && onSkip && (
        <button
          type="button"
          data-skip-warmup=""
          onClick={onSkip}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2 text-[13px] font-bold text-sun"
        >
          Сразу к коду
        </button>
      )}
    </header>
  );
}
