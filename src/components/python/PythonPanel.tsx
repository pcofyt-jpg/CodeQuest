"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Check, ProjectFiles } from "@/content/lessons/types";
import { evaluatePythonChecks } from "@/lib/python/checks";
import { explainPyError } from "@/lib/python/explain";
import type { PyRunResult, RobotLevel } from "@/lib/python/prelude";
import { getPythonRunner, RUN_TIMEOUT_MS, type PythonStatus } from "@/lib/python/runner";
import type { CheckOutcome } from "@/components/studio/useCheckRunner";
import { RobotWorld } from "./RobotWorld";
import { StepViewer } from "./StepViewer";

// ---------- статус загрузки Python ----------

export function usePythonStatus(): PythonStatus {
  const status = useSyncExternalStore(
    (onChange) => getPythonRunner().onStatus(onChange),
    () => getPythonRunner().status,
    () => "idle" as PythonStatus,
  );
  // Загружаем Python заранее, пока ребёнок читает урок.
  useEffect(() => {
    getPythonRunner().warmUp();
  }, []);
  return status;
}

// ---------- проверки урока ----------

export function usePythonChecks(level: RobotLevel | null) {
  const [outcome, setOutcome] = useState<CheckOutcome>({ status: "idle" });
  const start = useCallback(
    async (files: ProjectFiles, checks: Check[]) => {
      setOutcome({ status: "running" });
      const runner = getPythonRunner();
      const { results, lastRun } = await evaluatePythonChecks(
        (code, stdin, lvl) => runner.run(code, stdin, lvl),
        files,
        checks,
        level,
      );
      if (lastRun?.timedOut) {
        setOutcome({
          status: "failed",
          reason: `Программа работала дольше ${RUN_TIMEOUT_MS / 1000} секунд и была остановлена. Похоже, цикл никогда не заканчивается.`,
        });
        return;
      }
      setOutcome({ status: "done", results, passed: results.every((r) => r.ok), files });
    },
    [level],
  );
  const reset = useCallback(() => setOutcome({ status: "idle" }), []);
  return { start, outcome, reset };
}

// ---------- панель результата ----------

type Props = {
  code: string;
  level: RobotLevel | null;
  /** показывать поле ввода (в уроке есть input) */
  needsInput: boolean;
  defaultInput?: string;
  onJumpToLine: (line: number) => void;
};

export function PythonPanel({ code, level, needsInput, defaultInput = "", onJumpToLine }: Props) {
  const status = usePythonStatus();
  const [stdin, setStdin] = useState(defaultInput);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PyRunResult | null>(null);
  const [live, setLive] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  /** «По шагам»: код, который разбираем, и его запись */
  const [trace, setTrace] = useState<{ code: string; run: PyRunResult } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  // Анимация пути робота: шаг за шагом после запуска.
  useEffect(() => {
    window.clearInterval(timer.current);
    const len = result?.robot?.path.length ?? 0;
    if (len <= 1) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s >= len - 1) {
          window.clearInterval(timer.current);
          return s;
        }
        return s + 1;
      });
    }, 260);
    return () => window.clearInterval(timer.current);
  }, [result]);

  const inputLines = () => stdin.split("\n").filter((l, i, arr) => l !== "" || i < arr.length - 1);

  const runSteps = async () => {
    setRunning(true);
    const r = await getPythonRunner().run(code, inputLines(), level, undefined, true);
    setTrace({ code, run: r });
    setRunning(false);
  };

  const run = async () => {
    setRunning(true);
    setTrace(null);
    setLive([]);
    setStep(0);
    const lines = inputLines();
    const r = await getPythonRunner().run(code, lines, level, (line) => setLive((prev) => [...prev, line].slice(-300)));
    setResult(r);
    setRunning(false);
  };

  const finished = !result?.robot || step >= result.robot.path.length - 1;
  const output = result ? result.output : live;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
        <h2 className="text-sm font-semibold text-muted">Результат</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={runSteps}
            disabled={running}
            className="min-h-11 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm font-semibold text-ink disabled:opacity-60"
          >
            По шагам
          </button>
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="min-h-11 rounded-lg bg-mint px-4 py-1.5 text-sm font-semibold text-on-accent disabled:opacity-60"
          >
            {running ? "Выполняю…" : "▶ Запустить"}
          </button>
        </div>
      </div>
      {trace ? (
        <StepViewer code={trace.code} run={trace.run} level={level} onClose={() => setTrace(null)} />
      ) : (
        <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {status === "loading" && (
          <p role="status" className="mx-4 mt-3 rounded-lg bg-sun-soft px-3 py-2 text-sm">
            Загружаю Python… В первый раз это занимает несколько секунд, потом — мгновенно.
          </p>
        )}
        {status === "failed" && (
          <p role="alert" className="mx-4 mt-3 rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral">
            Python не загрузился. Проверь интернет и обнови страницу.
          </p>
        )}
        {level && <RobotWorld level={level} state={result?.robot ?? null} step={step} />}
        {level && result?.robot && finished && (
          <p role="status" className="px-4 text-center text-[15px] font-semibold">
            {result.robot.atGoal
              ? result.robot.gems === result.robot.totalGems
                ? "Робот у флажка и собрал все кристаллы!"
                : `Робот у флажка, кристаллов: ${result.robot.gems} из ${result.robot.totalGems}.`
              : result.robot.crashed
                ? ""
                : "Робот остановился, но не дошёл до флажка."}
          </p>
        )}
        {needsInput && (
          <div className="px-4 pt-3">
            <label htmlFor="py-stdin" className="text-sm font-semibold text-muted">
              Ввод для программы — по строке на каждый input()
            </label>
            <textarea
              id="py-stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={3}
              spellCheck={false}
              className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[16px]"
            />
          </div>
        )}
      </div>
      <section aria-label="Консоль" className="flex max-h-[45%] min-h-[110px] flex-col border-t border-[#3a312b] bg-[#1b1714] text-[#f6efe6]">
        <h2 className="px-4 pt-2 pb-1 text-sm font-semibold text-[#d9cbbd]">Вывод программы</h2>
        <ol aria-live="polite" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-2 font-mono text-[16px] leading-relaxed">
          {output.length === 0 && !result?.error && !result?.timedOut && (
            <li className="px-2 font-sans text-sm text-[#d9cbbd]">Нажми «▶ Запустить» — здесь появится то, что напечатает программа.</li>
          )}
          {output.map((line, i) => (
            <li key={i} className="px-2 break-words whitespace-pre-wrap">
              {line}
            </li>
          ))}
          {result?.timedOut && (
            <li className="rounded-lg bg-coral-soft px-2 py-1 font-sans text-sm text-coral">
              Программа работала дольше {RUN_TIMEOUT_MS / 1000} секунд и была остановлена. Похоже, цикл никогда не
              заканчивается — проверь его условие.
            </li>
          )}
          {result?.error && finished && (
            <li className="rounded-lg bg-coral-soft px-2 py-1 text-coral">
              <p className="mb-0.5 font-sans text-sm font-medium text-ink">{explainPyError(result.error)}</p>
              <p className="break-words whitespace-pre-wrap">
                {result.error.type}: {result.error.message.replace(/\s*\(<твой код>, line \d+\)/, "")}
                {result.error.line != null && (
                  <>
                    {" "}
                    <button
                      type="button"
                      onClick={() => onJumpToLine(result.error!.line!)}
                      className="font-sans text-sm font-semibold text-route underline underline-offset-2"
                    >
                      строка {result.error.line}
                    </button>
                  </>
                )}
              </p>
            </li>
          )}
        </ol>
      </section>
        </>
      )}
    </div>
  );
}
