"use client";

import { useState } from "react";
import { explainPyError } from "@/lib/python/explain";
import { MAX_TRACE_STEPS, type PyRunResult, type RobotLevel, type TraceStep, type TraceVar } from "@/lib/python/prelude";
import { RobotWorld, type FieldLook } from "./RobotWorld";

const varKey = (v: TraceVar) => `${v.fn ?? ""}.${v.name}`;

/** Какие переменные появились или поменялись с прошлого шага. */
export function changedVars(prev: TraceStep | undefined, cur: TraceStep): Set<string> {
  const before = new Map((prev?.vars ?? []).map((v) => [varKey(v), v.value]));
  return new Set(cur.vars.filter((v) => prev && before.get(varKey(v)) !== v.value).map(varKey));
}

/**
 * «По шагам»: программа уже выполнена и записана, ребёнок листает запись вперёд и назад.
 * Видно строку, которая сейчас выполнится, переменные и вывод к этому моменту.
 */
export function StepViewer({
  code,
  run,
  level,
  look,
  onClose,
}: {
  code: string;
  run: PyRunResult;
  level: RobotLevel | null;
  look?: FieldLook;
  onClose: () => void;
}) {
  const [at, setAt] = useState(0);
  const steps = run.steps ?? [];
  const step = steps[at];
  const last = at >= steps.length - 1;
  const lines = code.replace(/\s+$/, "").split("\n");

  if (!step) {
    return (
      <div className="space-y-3 p-4 text-[15px]">
        <p role="status" className="rounded-lg bg-coral-soft px-3 py-2 text-ink">
          {run.error ? explainPyError(run.error) : "Здесь пока нечего показать: в программе нет команд или она не успела выполниться."}
          {run.error?.line != null && ` Строка ${run.error.line}.`}
        </p>
        <button type="button" onClick={onClose} className="min-h-11 font-semibold text-route underline underline-offset-4">
          Закрыть
        </button>
      </div>
    );
  }

  const changed = changedVars(steps[at - 1], step);
  const failed = last && run.error ? run.error : null;
  const activeLine = failed?.line ?? step.line;
  const status = failed
    ? `На строке ${failed.line ?? "?"} программа остановилась. ${explainPyError(failed)}`
    : step.ret
      ? `Функция ${step.ret.fn} вернула ${step.ret.value}`
      : step.line === null
        ? "Программа закончилась"
        : `Сейчас выполнится строка ${step.line}`;

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-muted">
          Шаг {at + 1} из {steps.length}
        </p>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm font-semibold text-route underline underline-offset-4">
          Закрыть
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setAt(at - 1)}
          disabled={at === 0}
          className="min-h-12 rounded-xl border border-line-strong bg-surface font-semibold text-ink disabled:opacity-40"
        >
          ← Назад
        </button>
        <button
          type="button"
          onClick={() => setAt(at + 1)}
          disabled={last}
          className="min-h-12 rounded-xl bg-route font-semibold text-on-accent disabled:opacity-40"
        >
          Дальше →
        </button>
      </div>
      <p role="status" className={`rounded-lg px-3 py-2 text-[15px] ${failed ? "bg-coral-soft" : "bg-sun-soft"}`}>
        {status}
      </p>
      {last && run.stepsCut && (
        <p className="rounded-lg bg-coral-soft px-3 py-2 text-[15px]">
          Показаны первые {MAX_TRACE_STEPS} шагов. Если программа должна быть короткой, проверь, заканчивается ли цикл.
        </p>
      )}

      {level && <RobotWorld level={level} state={run.robot} step={step.path} look={look} />}

      <ol aria-label="Код программы" className="overflow-x-auto rounded-lg border border-line bg-surface py-1 font-mono text-[14px] leading-relaxed">
        {lines.map((text, i) => {
          const on = activeLine === i + 1;
          return (
            <li key={i} aria-current={on ? "step" : undefined} className={`flex w-max min-w-full ${on ? "bg-[#ffe0ae]" : ""}`}>
              <span aria-hidden="true" className="w-9 shrink-0 pr-2 text-right text-muted">
                {on ? "▶" : i + 1}
              </span>
              <span className="pr-3 whitespace-pre">{text || " "}</span>
            </li>
          );
        })}
      </ol>

      <div>
        <h3 className="text-sm font-semibold text-muted">Переменные</h3>
        {step.vars.length === 0 ? (
          <p className="mt-1 text-[15px]">Пока ни одной.</p>
        ) : (
          <table className="mt-1 w-full border-collapse text-left font-mono text-[14px]">
            <thead className="sr-only">
              <tr>
                <th scope="col">Имя</th>
                <th scope="col">Значение</th>
              </tr>
            </thead>
            <tbody>
              {step.vars.map((v) => {
                const isNew = changed.has(varKey(v));
                return (
                  <tr key={varKey(v)} className={isNew ? "bg-[#dff3e6]" : ""}>
                    <th scope="row" className="w-2/5 border border-line px-2 py-1 align-top font-semibold [overflow-wrap:anywhere]">
                      {v.name}
                      {v.fn && <span className="block font-sans text-xs font-normal text-muted">внутри {v.fn}</span>}
                    </th>
                    <td className="border border-line px-2 py-1 [overflow-wrap:anywhere]">
                      {v.value}
                      {isNew && <span className="ml-2 font-sans text-xs font-semibold text-mint">новое</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-muted">Напечатано</h3>
        <pre className="mt-1 min-h-10 rounded-lg bg-[#1b1714] px-3 py-2 font-mono text-[14px] whitespace-pre-wrap text-[#f6efe6] [overflow-wrap:anywhere]">
          {run.output.slice(0, step.out).join("\n") || " "}
        </pre>
      </div>
    </div>
  );
}
