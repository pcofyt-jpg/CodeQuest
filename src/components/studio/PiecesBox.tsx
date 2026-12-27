"use client";

import { useState } from "react";
import type { Lesson, ProjectFiles } from "@/content/lessons/types";
import { assemble, buildPieces, foldRows, sameLine, sameOrder, type PiecesModel } from "@/lib/lessons/pieces";
import { REVIEW_LABELS } from "@/lib/lessons/solutionReview";
import { evaluatePythonChecks } from "@/lib/python/checks";
import { getPythonRunner } from "@/lib/python/runner";
import { wrongLayout } from "./PracticeBlock";
import { useCheckRunner } from "./useCheckRunner";

/**
 * «Собери из кусочков»: появляется после двух неудачных проверок.
 * Порядок строк бывает разным, поэтому собранный код, не похожий на пример, проверяют проверки урока.
 */
export function PiecesBox({ lesson, starter }: { lesson: Lesson; starter: ProjectFiles }) {
  const [open, setOpen] = useState(false);
  const [model] = useState(() => buildPieces(lesson, starter));
  if (!model) return null;
  return (
    <section aria-labelledby="pieces-title" className="min-w-0 rounded-2xl border border-route bg-route-soft px-4 py-3">
      <h2 id="pieces-title" className="text-[16px] font-bold text-ink">
        Собери из кусочков
      </h2>
      {open ? (
        <Puzzle lesson={lesson} model={model} onClose={() => setOpen(false)} />
      ) : (
        <>
          <p className="mt-1 text-[15px] leading-relaxed">
            Не выходит с первого раза — это нормально. Вот строки решения, только перемешанные. Собери их, а потом напиши код сам.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn-primary mt-2 inline-flex min-h-11 items-center rounded-xl px-5 font-extrabold text-white"
          >
            Собрать
          </button>
        </>
      )}
    </section>
  );
}

type Phase = "build" | "checking" | "wrong" | "type" | "done";

function Puzzle({ lesson, model, onClose }: { lesson: Lesson; model: PiecesModel; onClose: () => void }) {
  /** место → номер кусочка */
  const [placed, setPlaced] = useState<(number | null)[]>(() => model.pieces.map(() => null));
  const [phase, setPhase] = useState<Phase>("build");
  const [typed, setTyped] = useState("");
  const [misses, setMisses] = useState(0);
  const web = useCheckRunner();
  const python = lesson.lang === "python";

  // Ответ веб-проверки приходит из песочницы: пока ждём его, показываем «Проверяю».
  const webDone = phase === "checking" && !python && (web.outcome.status === "done" || web.outcome.status === "failed");
  const now: Phase = webDone ? (web.outcome.status === "done" && web.outcome.passed ? "type" : "wrong") : phase;
  const solved = now === "type" || now === "done";
  const finished = now === "done" || (now === "type" && !model.typed);

  const nextSlot = placed.indexOf(null);
  const pool = model.order.filter((p) => !placed.includes(p));

  const put = (piece: number) => {
    if (nextSlot < 0) return;
    setPlaced(placed.map((p, i) => (i === nextSlot ? piece : p)));
    setPhase("build");
  };
  const take = (slot: number) => {
    setPlaced(placed.map((p, i) => (i === slot ? null : p)));
    setPhase("build");
    web.reset();
  };

  const check = async () => {
    const order = placed.filter((p): p is number => p !== null);
    if (sameOrder(model, order)) {
      setPhase("type");
      return;
    }
    const files = assemble(lesson, model, order);
    setPhase("checking");
    if (python) {
      const runner = getPythonRunner();
      const { results } = await evaluatePythonChecks((c, stdin, lvl) => runner.run(c, stdin, lvl), files, lesson.checks, lesson.robot ?? null);
      setPhase(results.every((r) => r.ok) ? "type" : "wrong");
    } else {
      web.start(files, lesson.checks, lesson.checkWidth, lesson.checkStorage);
    }
  };

  const hidden = now === "type" ? model.typed : null;

  return (
    <div className="mt-2">
      <p className="text-[15px] leading-relaxed">
        {solved
          ? finished
            ? "Готово! Прочитай код ещё раз, закрой его и напиши в редакторе сам. Слова и цвета могут быть твоими."
            : "Порядок верный! Одна строка спряталась. Напечатай её сам."
          : "Нажимай на кусочки по порядку. Ошибся — нажми на строку в коде, и она вернётся."}
      </p>

      <p className="mt-2 text-sm font-semibold text-muted">{REVIEW_LABELS[model.file]}</p>
      <div aria-label="Собранный код" className="mt-1 overflow-x-auto rounded-lg border border-line bg-surface py-1 font-mono text-[13px] leading-relaxed">
        {foldRows(model.rows).map((row, i) => {
          if (row.kind === "fold") {
            return (
              <div key={i} className="px-3 font-sans text-xs text-muted">
                … ещё строк: {row.count}
              </div>
            );
          }
          if (row.kind === "given") {
            return (
              <div key={i} className="min-h-5 w-max px-3 whitespace-pre text-muted">
                {row.text}
              </div>
            );
          }
          const piece = placed[row.slot];
          if (piece === null || piece === undefined) {
            return (
              <div
                key={i}
                className={`mx-2 my-1 min-h-9 rounded-md border-2 border-dashed ${row.slot === nextSlot ? "border-route bg-route-soft" : "border-line-strong"}`}
              >
                <span className="sr-only">Пустое место {row.slot + 1}</span>
              </div>
            );
          }
          if (hidden && hidden.piece === piece) {
            return (
              <div key={i} className="mx-2 my-1 rounded-md bg-[#ffe7c2] px-2 py-1.5 whitespace-pre text-ink">
                {model.pieces[piece]!.split("\n").map((line, k) =>
                  k === hidden.line ? (
                    <div key={k} className="rounded bg-white font-sans outline-2 outline-route">
                      <span className="font-mono">{line.match(/^\s*/)![0]}</span>? напечатай ниже
                    </div>
                  ) : (
                    <div key={k}>{line}</div>
                  ),
                )}
              </div>
            );
          }
          return (
            <button
              key={i}
              type="button"
              disabled={solved || now === "checking"}
              onClick={() => take(row.slot)}
              className="mx-2 my-1 block min-h-9 min-w-[calc(100%-1rem)] rounded-md bg-[#ffe7c2] px-2 py-1.5 text-left whitespace-pre text-ink"
            >
              {model.pieces[piece]}
            </button>
          );
        })}
      </div>

      {pool.length > 0 && (
        <div aria-label="Кусочки" className="mt-3 flex flex-col gap-1.5">
          {pool.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => put(p)}
              className="min-h-11 overflow-x-auto rounded-lg border-2 border-line-strong bg-surface px-3 py-2 text-left font-mono text-[13px] whitespace-pre text-ink hover:border-route"
            >
              {model.pieces[p]}
            </button>
          ))}
        </div>
      )}

      {pool.length === 0 && !solved && (
        <button
          type="button"
          onClick={check}
          disabled={now === "checking"}
          className="btn-primary mt-3 min-h-11 rounded-xl px-5 font-extrabold text-white disabled:opacity-60"
        >
          {now === "checking" ? "Проверяю…" : "Проверить порядок"}
        </button>
      )}
      {now === "wrong" && (
        <p role="status" className="mt-2 rounded-lg bg-coral-soft px-3 py-2 text-[15px]">
          Пока не работает. Прочитай код сверху вниз: что должно случиться раньше? Верни строки и попробуй другой порядок.
        </p>
      )}

      {now === "type" && model.typed && (
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (sameLine(model.typed!.text, typed)) setPhase("done");
            else setMisses((m) => m + 1);
          }}
        >
          <label htmlFor="pieces-type" className="block text-[15px] font-semibold">
            Спрятанная строка
          </label>
          <input
            id="pieces-type"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="mt-1 w-full rounded-lg border-2 border-route/50 bg-surface px-3 py-2 font-mono text-[16px]"
          />
          {wrongLayout(model.typed.text, typed) && (
            <p role="status" className="mt-1 text-[15px]">
              Похоже, включена русская раскладка. Переключи на английскую.
            </p>
          )}
          <button type="submit" className="mt-2 min-h-11 rounded-xl bg-route px-5 font-semibold text-on-accent">
            Проверить строку
          </button>
          {misses > 0 && (
            <p role="status" className="mt-2 text-[15px]">
              Ещё не то.{" "}
              {misses === 1 ? (
                <>
                  Начинается так: <code className="font-mono">{model.typed.text.trim().slice(0, Math.ceil(model.typed.text.trim().length / 3))}…</code>
                </>
              ) : (
                <>
                  Вот она: <code className="font-mono [overflow-wrap:anywhere]">{model.typed.text.trim()}</code>
                </>
              )}
            </p>
          )}
        </form>
      )}

      <button type="button" onClick={onClose} className="mt-2 block min-h-11 font-semibold text-route underline underline-offset-4">
        {finished ? "Закрыть и написать самому" : "Закрыть"}
      </button>
      {web.frame}
    </div>
  );
}
