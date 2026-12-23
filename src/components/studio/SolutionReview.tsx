"use client";

import { useState } from "react";
import type { Lesson, ProjectFiles } from "@/content/lessons/types";
import { isExampleApproved } from "@/content/lessons/approvedExamples";
import { buildReview } from "@/lib/lessons/solutionReview";

/**
 * «Разбор решения»: страховка от тупика, а не замена самостоятельной работы.
 * Пример — утверждённый reference. В код ребёнка разбор ничего не пишет.
 */
export function SolutionReview({
  lesson,
  current,
  plusBaseline,
}: {
  lesson: Lesson;
  current: ProjectFiles;
  /** С чем сравнивать строки для «+»: стартовая точка урока или код ребёнка. */
  plusBaseline: ProjectFiles;
}) {
  const [open, setOpen] = useState(false);
  if (!isExampleApproved(lesson.slug)) return null;
  const review = buildReview(lesson, current, plusBaseline);
  if (!review || review.files.length === 0) return null;

  return (
    <section aria-labelledby="review-title" className="min-w-0 max-w-full overflow-x-hidden rounded-2xl border border-sun bg-sun-soft px-4 py-3">
      <h2 id="review-title" className="text-[15px] font-bold text-ink">
        Разбор решения
      </h2>
      {!open ? (
        <>
          <p className="mt-1 text-sm leading-relaxed">
            Не получается уже несколько раз, и подсказки кончились — это нормально. Можно посмотреть правильное решение и
            разобраться в нём.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-sun px-4 py-2 font-semibold text-on-accent"
          >
            Открыть разбор
          </button>
        </>
      ) : (
        <div className="mt-2 flex min-w-0 flex-col gap-3">
          <p className="text-sm leading-relaxed">
            Строки со знаком <b>+</b> — те, которых нет в твоём коде. Не копируй: перепиши их вручную и подумай, что делает
            каждая. Так решение запомнится.
          </p>
          {review.phrase && <p className="text-sm leading-relaxed">{review.phrase}</p>}
          {review.files.map((file) => (
            <div key={file.file} className="min-w-0">
              <p className="text-sm font-semibold text-muted">{file.label}</p>
              <pre
                className="mt-1 w-full max-w-full overflow-x-hidden rounded-lg bg-deep py-2 font-mono text-[13px] leading-relaxed"
                style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", wordBreak: "break-word" }}
              >
                {file.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`px-3 ${line.plus ? "bg-sun/20 text-ink" : "text-ink/70"}`}
                    style={{ display: "grid", gridTemplateColumns: "0.75rem minmax(0, 1fr)", whiteSpace: "pre-wrap" }}
                  >
                    <span aria-hidden="true" className="text-sun">
                      {line.plus ? "+" : " "}
                    </span>
                    {line.plus && <span className="sr-only">Нет у тебя: </span>}
                    <span style={{ minWidth: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{line.text || " "}</span>
                  </div>
                ))}
              </pre>
            </div>
          ))}
          {review.unchangedLine && <p className="text-sm leading-relaxed">{review.unchangedLine}</p>}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-muted">Почему так</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
              {review.because.map((x) => (
                <li key={x} className="[overflow-wrap:anywhere]">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
