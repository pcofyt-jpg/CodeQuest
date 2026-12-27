"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePythonStatus } from "@/components/python/PythonPanel";
import { RobotWorld, type FieldLook } from "@/components/python/RobotWorld";
import { StepViewer } from "@/components/python/StepViewer";
import { CodeEditor } from "@/components/studio/CodeEditor";
import { MAX_STARS, allLevels, parseMap, worlds, type ExpeditionLevel, type ExpeditionWorld, type WorldTheme } from "@/content/expedition/worlds";
import { getLesson } from "@/content/lessons/catalog";
import { evaluateLevel, type LevelResult } from "@/lib/expedition/evaluate";
import { MAX_LEVEL_CODE, expeditionStore, isLevelOpen, isWorldOpen } from "@/lib/expedition/store";
import { useExpedition } from "@/lib/expedition/useExpedition";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { explainPyError } from "@/lib/python/explain";
import type { PyRunResult } from "@/lib/python/prelude";
import { RUN_TIMEOUT_MS, getPythonRunner } from "@/lib/python/runner";

const STEP_MS = 220;

const LOOK: Record<WorldTheme, FieldLook & { card: string; border: string }> = {
  les: { ground: "#e9f5df", grid: "#cfe3bf", block: "#d3e8c3", kind: "tree", card: "#e9f5df", border: "#c4dfae" },
  sneg: { ground: "#eef6fd", grid: "#d3e4f2", block: "#d9e9f6", kind: "ice", card: "#e8f2fc", border: "#cde0f5" },
  tuman: { ground: "#f1eff6", grid: "#dcd8e8", block: "#dcd8e8", kind: "stone", card: "#efe9f8", border: "#d9c8f0" },
  mosty: { ground: "#fdf1dd", grid: "#ecd9b8", block: "#79aedb", kind: "water", card: "#ffe7c2", border: "#f0d2a4" },
};

function subscribeHash(l: () => void) {
  window.addEventListener("hashchange", l);
  return () => window.removeEventListener("hashchange", l);
}

function Stars({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <span role="img" aria-label={`Звёзд: ${n} из 3`} className={big ? "text-3xl" : "text-lg"}>
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" className={i <= n ? "text-[#c45f0a]" : "text-ink/25"}>
          {i <= n ? "★" : "☆"}
        </span>
      ))}
    </span>
  );
}

/** «Экспедиция Кью»: карта миров и уровень. Адрес уровня — #les-1, кнопка «Назад» работает. */
export function ExpeditionPage() {
  const hydrated = useHydrated();
  const { completed } = useProgress();
  const data = useExpedition();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const index = allLevels.findIndex((x) => x.level.id === hash);
  const found = allLevels[index];

  if (!hydrated) {
    return (
      <main className="px-5 py-10 text-center text-muted" role="status">
        Открываю карту…
      </main>
    );
  }
  if (found && isLevelOpen(found.world, found.world.levels.indexOf(found.level), completed, data.stars)) {
    const next = allLevels[index + 1];
    const nextOpen = next && isWorldOpen(next.world, completed) ? next.level : null;
    return <LevelScreen key={found.level.id} world={found.world} level={found.level} next={nextOpen} />;
  }
  return <WorldMap completed={completed} stars={data.stars} />;
}

function WorldMap({ completed, stars }: { completed: string[]; stars: Record<string, number> }) {
  const total = Object.values(stars).reduce((s, n) => s + n, 0);
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 pt-3 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Экспедиция Кью</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Маяк погас. Собери его кристаллы: робота ведёт твой код на Python. За уровень можно получить три звезды.
        </p>
        <p className="mt-2 text-[16px] font-bold">
          Звёзд: {total} из {MAX_STARS}
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {worlds.map((w, i) => {
          const open = isWorldOpen(w, completed);
          const lesson = w.requires ? getLesson(w.requires) : undefined;
          return (
            <li key={w.id} className="rounded-[26px] border p-5" style={{ background: LOOK[w.id].card, borderColor: LOOK[w.id].border }}>
              <p className="text-[13px] font-bold">Мир {i + 1}</p>
              <h2 className="text-[1.3rem] leading-tight font-extrabold">{w.title}</h2>
              <p className="mt-1 text-[15px] leading-relaxed">{w.about}</p>
              {open ? (
                <ol className="mt-3 grid gap-2">
                  {w.levels.map((l, k) => {
                    const can = isLevelOpen(w, k, completed, stars);
                    const body = (
                      <>
                        <span className="min-w-0 flex-1">
                          {k + 1}. {l.title}
                        </span>
                        {can ? <Stars n={stars[l.id] ?? 0} /> : <span className="text-sm font-medium">{k > 0 && (stars[w.levels[k - 1]!.id] ?? 0) <= 0 ? `после уровня ${k}` : `после урока «${getLesson(l.requiresLesson ?? "")?.title ?? "нужного"}»`}</span>}
                      </>
                    );
                    return (
                      <li key={l.id}>
                        {can ? (
                          <a href={`#${l.id}`} className="flex min-h-12 items-center gap-2 rounded-2xl bg-white/80 px-4 py-2 text-[16px] font-bold text-ink">
                            {body}
                          </a>
                        ) : (
                          <span className="flex min-h-12 items-center gap-2 rounded-2xl border border-ink/15 px-4 py-2 text-[16px] font-semibold text-ink/75">
                            {body}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-3 rounded-2xl bg-white/80 px-4 py-3 text-[15px]">
                  Откроется после урока «{lesson?.title}» в курсе Python: там ты узнаешь команды этого мира.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function LevelScreen({ world, level, next }: { world: ExpeditionWorld; level: ExpeditionLevel; next: ExpeditionLevel | null }) {
  const status = usePythonStatus();
  const best = useExpedition().stars[level.id] ?? 0;
  const [code, setCode] = useState(() => expeditionStore.getSnapshot().code[level.id] ?? level.start);
  const [resetKey, setResetKey] = useState(0);
  const [mapIndex, setMapIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<LevelResult | null>(null);
  const [step, setStep] = useState(0);
  const [hint, setHint] = useState(false);
  const [trace, setTrace] = useState<{ code: string; run: PyRunResult } | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const look = LOOK[world.id];
  const field = parseMap(level.maps[mapIndex]!);
  const run = result?.runs[mapIndex] ?? null;
  const pathEnd = (run?.robot?.path.length ?? 1) - 1;
  const walking = result !== null && step < pathEnd;

  // Уровень открывают из середины карты или прошлого уровня: показываем его с начала.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!walking) return;
    const t = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [walking, step]);

  useEffect(() => {
    if (trace) traceRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [trace]);

  const change = useCallback(
    (_: string, value: string) => {
      setCode(value);
      setResult(null);
      setStep(0);
      expeditionStore.saveCode(level.id, value.slice(0, MAX_LEVEL_CODE));
    },
    [level.id],
  );

  const showMap = (i: number) => {
    setMapIndex(i);
    setStep(0);
  };

  const start = async () => {
    setRunning(true);
    setTrace(null);
    const r = await evaluateLevel((c, stdin, lvl) => getPythonRunner().run(c, stdin, lvl), code, level);
    setMapIndex(r.failedMap ?? 0);
    setStep(0);
    setResult(r);
    setRunning(false);
    if (r.stars > 0) expeditionStore.saveStars(level.id, r.stars);
    fieldRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const runSteps = async () => {
    setRunning(true);
    const r = await getPythonRunner().run(code, [], field, undefined, true);
    setTrace({ code, run: r });
    setRunning(false);
  };

  const levelNumber = world.levels.indexOf(level) + 1;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-4 px-4 pt-2 sm:px-8 lg:grid-cols-2 lg:items-start">
      <section className="flex min-w-0 flex-col gap-3">
        <a href="#" className="inline-flex min-h-11 items-center self-start font-semibold text-route underline underline-offset-4">
          ← Карта миров
        </a>
        <div>
          <p className="text-[13px] font-bold text-muted">
            {world.title} · уровень {levelNumber} из {world.levels.length} · лучший результат <Stars n={best} />
          </p>
          <h1 className="text-[1.6rem] leading-tight font-extrabold">{level.title}</h1>
          <p className="mt-1 text-[16px] leading-relaxed">{level.brief}</p>
        </div>

        {level.maps.length > 1 && (
          <div role="group" aria-label="Карты уровня" className="flex flex-wrap gap-2">
            {level.maps.map((_, i) => {
              const r = result?.runs[i];
              const mark = r ? (i === result!.failedMap ? " ✗" : " ✓") : "";
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={mapIndex === i}
                  onClick={() => showMap(i)}
                  className={`min-h-11 rounded-xl px-4 font-semibold ${mapIndex === i ? "bg-route text-on-accent" : "border border-line-strong bg-surface"}`}
                >
                  Карта {i + 1}
                  {mark}
                </button>
              );
            })}
          </div>
        )}

        <div ref={fieldRef}>
          <RobotWorld level={field} state={run?.robot ?? null} step={step} look={look} />
        </div>

        {result && !walking && <Verdict level={level} result={result} next={next} mapIndex={mapIndex} />}
      </section>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="h-[260px] overflow-hidden rounded-2xl border border-line bg-surface">
          <CodeEditor
            files={{ html: "", css: "", js: "", py: code }}
            active="py"
            onActiveChange={() => {}}
            onChange={change}
            resetKey={resetKey}
            jumpTo={null}
            fileTabs={["py"]}
            showSymbols
          />
        </div>

        {status === "loading" && (
          <p role="status" className="rounded-lg bg-sun-soft px-3 py-2 text-sm">
            Загружаю Python… В первый раз это занимает несколько секунд.
          </p>
        )}
        {status === "failed" && (
          <p role="alert" className="rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral">
            Python не загрузился. Проверь интернет и обнови страницу.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={start}
            disabled={running}
            className="btn-primary min-h-12 flex-1 rounded-2xl px-5 text-[17px] font-extrabold text-white disabled:opacity-60"
          >
            {running ? "Выполняю…" : "▶ В путь"}
          </button>
          <button
            type="button"
            onClick={runSteps}
            disabled={running}
            className="min-h-12 rounded-2xl border border-line-strong bg-surface px-4 font-semibold disabled:opacity-60"
          >
            По шагам
          </button>
        </div>

        <div className="flex flex-wrap gap-x-5">
          <button type="button" onClick={() => setHint(!hint)} aria-expanded={hint} className="min-h-11 font-semibold text-route underline underline-offset-4">
            {hint ? "Спрятать подсказку" : "Подсказка"}
          </button>
          <button
            type="button"
            onClick={() => {
              change("py", level.start);
              setResetKey((k) => k + 1);
            }}
            className="min-h-11 font-semibold text-muted underline underline-offset-4"
          >
            Начать код заново
          </button>
        </div>
        {hint && <p className="rounded-xl bg-paper px-4 py-3 text-[15px] leading-relaxed">{level.hint}</p>}

        {trace && (
          <div ref={traceRef} className="flex max-h-[80dvh] flex-col rounded-2xl border border-line bg-paper">
            <StepViewer code={trace.code} run={trace.run} level={field} look={look} onClose={() => setTrace(null)} />
          </div>
        )}

        <details className="rounded-2xl border border-line bg-surface px-4 py-3" open={levelNumber === 1}>
          <summary className="min-h-8 cursor-pointer font-bold">Команды этого мира</summary>
          <dl className="mt-2 grid gap-2 text-[15px]">
            {world.commands.map((c) => (
              <div key={c.code}>
                <dt className="font-mono font-semibold">{c.code}</dt>
                <dd className="text-muted">{c.what}</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>
    </main>
  );
}

function Verdict({ level, result, next, mapIndex }: { level: ExpeditionLevel; result: LevelResult; next: ExpeditionLevel | null; mapIndex: number }) {
  if (result.blocked) {
    return (
      <p role="status" className="rounded-2xl bg-coral-soft px-4 py-3 text-[16px]">
        {result.blocked}
      </p>
    );
  }
  if (result.failedMap !== null) {
    if (mapIndex !== result.failedMap) return null;
    const r = result.runs[result.failedMap]!;
    const text = r.timedOut
      ? `Программа работала дольше ${RUN_TIMEOUT_MS / 1000} секунд и была остановлена. Похоже, цикл никогда не заканчивается.`
      : r.error
        ? `${explainPyError(r.error)}${r.error.line != null ? ` Строка ${r.error.line}.` : ""}`
        : "Кью остановился раньше флажка. Посмотри, где он встал, и допиши дорогу.";
    return (
      <p role="status" className="rounded-2xl bg-coral-soft px-4 py-3 text-[16px]">
        {result.failedMap > 0 && <b>Карта {result.failedMap + 1}. </b>}
        {text}
      </p>
    );
  }
  const goals = [
    { ok: true, text: "Кью дошёл до флажка" },
    { ok: result.allGems, text: "Собраны все кристаллы — для второй звезды" },
    { ok: result.lines <= level.maxLines, text: `Короткая программа: строк ${result.lines}, нужно не больше ${level.maxLines} — для третьей звезды` },
  ];
  return (
    <div role="status" className="rounded-2xl border border-[#b7e0c8] bg-[#e7f6ee] px-4 py-3">
      <Stars n={result.stars} big />
      <ul className="mt-1 space-y-1 text-[16px]">
        {goals.map((g) => (
          <li key={g.text}>
            <span aria-hidden="true">{g.ok ? "★" : "☆"} </span>
            <span className="sr-only">{g.ok ? "Есть: " : "Пока нет: "}</span>
            {g.text}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        {next ? (
          <a href={`#${next.id}`} className="btn-primary flex min-h-12 items-center justify-center rounded-2xl text-[16px] font-extrabold text-white">
            Дальше: {next.title}
          </a>
        ) : level.id === allLevels.at(-1)!.level.id ? (
          <p className="text-[17px] font-bold">Маяк снова горит! Экспедиция завершена.</p>
        ) : (
          <Link href="/obuchenie/#python" className="font-semibold text-route underline underline-offset-4">
            Следующий мир откроется по ходу курса Python
          </Link>
        )}
      </div>
    </div>
  );
}
