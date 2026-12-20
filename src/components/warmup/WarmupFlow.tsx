"use client";

import { useMemo, useState } from "react";
import type { Lesson } from "@/content/lessons/types";
import { getWarmup } from "@/content/warmup/catalog";
import type { WarmupStep } from "@/content/warmup/types";
import { FeedbackSheet } from "@/components/studio/FeedbackSheet";
import { LessonTopBar } from "@/components/studio/LessonTopBar";
import { buildWarmupPreview } from "@/lib/preview/warmupPreview";
import { guidingHint } from "@/lib/motivation/hints";
import { motivationStore } from "@/lib/motivation/store";
import { warmupReviewId } from "@/lib/motivation/ids";
import { optionOrder } from "@/lib/shuffle";

type Props = {
  lesson: Lesson;
  onDone: () => void;
  onSkip: () => void;
};

function shuffleList<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function WarmupFlow({ lesson, onDone, onSkip }: Props) {
  const pack = getWarmup(lesson.slug)!;
  const total = pack.steps.length + 1;
  const [index, setIndex] = useState(() => motivationStore.firstOpenWarmupStep(lesson.slug, pack.steps.length));
  const [errors, setErrors] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [sheet, setSheet] = useState<"ok" | "bad" | "bridge" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const step = pack.steps[index]!;

  const skip = () => {
    motivationStore.markWarmupDone(lesson.slug);
    onSkip();
  };

  const succeed = () => {
    motivationStore.markWarmupStep(lesson.slug, index);
    motivationStore.clearReview(warmupReviewId(lesson.slug, index));
    setSheet("ok");
  };

  const fail = () => {
    const next = errors + 1;
    setErrors(next);
    if (next >= 2) setShuffleSeed((s) => s + 1);
    if (next >= 3) motivationStore.markReview(warmupReviewId(lesson.slug, index));
    setSheet("bad");
  };

  const afterOk = () => {
    setSheet(null);
    setErrors(0);
    if (index + 1 >= pack.steps.length) {
      motivationStore.markWarmupDone(lesson.slug);
      setSheet("bridge");
      return;
    }
    setIndex(index + 1);
  };

  const hint = guidingHint(step.hints, Math.max(1, errors));

  return (
    <div data-warmup="" className="flex h-dvh flex-col bg-paper">
      <LessonTopBar
        courseId={lesson.course}
        step={index + 1}
        total={total}
        coding={false}
        showSkip
        onSkip={skip}
      />
      <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-36">
        <p className="text-[13px] font-bold tracking-wide text-sun uppercase">Разминка · шаг {index + 1}</p>
        <WarmupStepView key={`${step.id}-${shuffleSeed}-${attempt}`} lesson={lesson} step={step} shuffleSeed={shuffleSeed} onCheck={(ok) => (ok ? succeed() : fail())} />
      </main>
      <FeedbackSheet
        open={sheet === "ok"}
        ok
        title="Верно! +10 XP"
        text={step.explain}
        actionLabel="Дальше"
        onAction={afterOk}
      />
      <FeedbackSheet
        open={sheet === "bad"}
        ok={false}
        title="Не совсем так"
        text={hint.text}
        analogous={hint.analogous}
        actionLabel="Ещё раз"
        onAction={() => {
          setSheet(null);
          setAttempt((n) => n + 1);
        }}
      />
      {sheet === "bridge" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bridge-title"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-[#b7e0c8] bg-[#e7f6ee] px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
        >
          <h2 id="bridge-title" className="text-[18px] font-extrabold">
            Разминка пройдена · +XP
          </h2>
          <p className="mt-2 text-[16px]">Теперь можно писать настоящий код в редакторе.</p>
          <button
            type="button"
            onClick={onDone}
            className="btn-primary mt-4 flex min-h-[52px] w-full items-center justify-center rounded-2xl text-[16px] font-extrabold text-white"
          >
            Теперь напиши код сама →
          </button>
        </div>
      )}
    </div>
  );
}

function WarmupStepView({
  lesson,
  step,
  shuffleSeed,
  onCheck,
}: {
  lesson: Lesson;
  step: WarmupStep;
  shuffleSeed: number;
  onCheck: (ok: boolean) => void;
}) {
  if (step.kind === "predict") return <PredictView lesson={lesson} step={step} shuffleSeed={shuffleSeed} onCheck={onCheck} />;
  if (step.kind === "order") return <OrderView step={step} shuffleSeed={shuffleSeed} onCheck={onCheck} />;
  if (step.kind === "chips") return <ChipsView step={step} shuffleSeed={shuffleSeed} onCheck={onCheck} />;
  if (step.kind === "broken") return <BrokenView step={step} shuffleSeed={shuffleSeed} onCheck={onCheck} />;
  return <FillView step={step} onCheck={onCheck} />;
}

function CheckBar({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="btn-primary flex min-h-[52px] w-full items-center justify-center rounded-2xl text-[16px] font-extrabold text-white disabled:opacity-50"
      >
        Проверить
      </button>
    </div>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-3 overflow-x-hidden whitespace-pre-wrap rounded-2xl bg-[#1b1714] px-3 py-3 font-mono text-[16px] leading-relaxed text-[#f6efe6]">
      {code}
    </pre>
  );
}

function PredictView({
  lesson,
  step,
  shuffleSeed,
  onCheck,
}: {
  lesson: Lesson;
  step: Extract<WarmupStep, { kind: "predict" }>;
  shuffleSeed: number;
  onCheck: (ok: boolean) => void;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const order = useMemo(() => {
    const base = optionOrder(step.id, step.options.length);
    return shuffleSeed > 1 ? shuffleList(base, shuffleSeed + step.options.length) : base;
  }, [step.id, step.options.length, shuffleSeed]);
  const lang = lesson.lang === "python" ? "py" : lesson.focusFile;
  const preview = buildWarmupPreview(step.code, lang);
  return (
    <div>
      {step.idea.map((s) => (
        <p key={s} className="mt-2 text-[16px] leading-relaxed">
          {s}
        </p>
      ))}
      <CodeBlock code={step.code} />
      <iframe
        title="Вывод разминки"
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        srcDoc={preview}
        className="mt-3 h-24 w-full rounded-2xl border border-line bg-[#1b1714]"
      />
      <p className="mt-4 text-[16px] font-bold">{step.question}</p>
      <div className="mt-3 flex flex-col gap-2.5">
        {order.map((i) => (
          <button
            key={`${i}-${shuffleSeed}`}
            type="button"
            aria-pressed={chosen === i}
            onClick={() => setChosen(i)}
            className={`flex min-h-[52px] w-full items-center rounded-2xl border-2 px-4 py-3 text-left text-[16px] font-semibold shadow-[0_4px_0_#e8d8c0] ${
              chosen === i ? "border-route bg-raised" : "border-line bg-surface"
            }`}
          >
            {step.options[i]}
          </button>
        ))}
      </div>
      <CheckBar disabled={chosen === null} onClick={() => onCheck(chosen === step.correct)} />
    </div>
  );
}

function OrderView({
  step,
  shuffleSeed,
  onCheck,
}: {
  step: Extract<WarmupStep, { kind: "order" }>;
  shuffleSeed: number;
  onCheck: (ok: boolean) => void;
}) {
  const start = useMemo(() => shuffleList(step.lines.map((_, i) => i), shuffleSeed + 3), [step.lines, shuffleSeed]);
  const [picked, setPicked] = useState<number[]>([]);
  const pool = start.filter((i) => !picked.includes(i));
  return (
    <div>
      <p className="text-[16px] font-bold">{step.prompt}</p>
      <div aria-label="Твой код" className="mt-3 min-h-14 rounded-2xl border-2 border-dashed border-line bg-[#1b1714] p-2">
        {picked.map((i, k) => (
          <button
            key={`${i}-${k}`}
            type="button"
            onClick={() => setPicked(picked.filter((_, n) => n !== k))}
            className="mb-1 flex min-h-11 w-full items-center rounded-xl px-2 text-left font-mono text-[16px] text-[#f6efe6]"
          >
            {step.lines[i]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {pool.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked([...picked, i])}
            className="flex min-h-11 items-center rounded-2xl border border-line bg-surface px-3 text-left font-mono text-[16px]"
          >
            {step.lines[i]}
          </button>
        ))}
      </div>
      <CheckBar
        disabled={picked.length !== step.lines.length}
        onClick={() => onCheck(picked.every((i, k) => step.lines[i] === step.lines[k]))}
      />
    </div>
  );
}

function ChipsView({
  step,
  shuffleSeed,
  onCheck,
}: {
  step: Extract<WarmupStep, { kind: "chips" }>;
  shuffleSeed: number;
  onCheck: (ok: boolean) => void;
}) {
  const start = useMemo(() => shuffleList(step.chips.map((_, i) => i), shuffleSeed + 7), [step.chips, shuffleSeed]);
  const [picked, setPicked] = useState<number[]>([]);
  const pool = start.filter((i) => !picked.includes(i));
  return (
    <div>
      <p className="text-[16px] font-bold">{step.prompt}</p>
      <div aria-label="Собранная строка" className="mt-3 flex min-h-14 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-line bg-surface p-2">
        {picked.map((i, k) => (
          <button
            key={`${i}-${k}`}
            type="button"
            onClick={() => setPicked(picked.filter((_, n) => n !== k))}
            className="inline-flex min-h-11 min-w-11 items-center rounded-xl bg-[#1b1714] px-3 font-mono text-[16px] text-[#f6efe6]"
          >
            {step.chips[i]}
          </button>
        ))}
      </div>
      <div aria-label="Кусочки кода" className="mt-3 flex flex-wrap gap-2.5">
        {pool.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked([...picked, i])}
            className="inline-flex min-h-11 min-w-11 items-center rounded-xl border border-line bg-raised px-3 font-mono text-[16px]"
          >
            {step.chips[i]}
          </button>
        ))}
      </div>
      <CheckBar
        disabled={picked.length !== step.chips.length}
        onClick={() => onCheck(picked.every((i, k) => step.chips[i] === step.chips[k]))}
      />
    </div>
  );
}

function BrokenView({
  step,
  shuffleSeed,
  onCheck,
}: {
  step: Extract<WarmupStep, { kind: "broken" }>;
  shuffleSeed: number;
  onCheck: (ok: boolean) => void;
}) {
  const [line, setLine] = useState<number | null>(null);
  const [why, setWhy] = useState<number | null>(null);
  const whyOrder = shuffleSeed > 1 ? shuffleList(step.whyOptions.map((_, i) => i), shuffleSeed) : step.whyOptions.map((_, i) => i);
  return (
    <div>
      <p className="text-[16px] font-bold">{step.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {step.lines.map((text, i) => (
          <button
            key={text}
            type="button"
            aria-pressed={line === i}
            onClick={() => setLine(i)}
            className={`flex min-h-11 items-center rounded-2xl px-3 text-left font-mono text-[16px] ${
              line === i ? "bg-raised" : "bg-[#1b1714] text-[#f6efe6]"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[16px] font-bold">Почему?</p>
      <div className="mt-2 flex flex-col gap-2.5">
        {whyOrder.map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={why === i}
            onClick={() => setWhy(i)}
            className={`flex min-h-[52px] items-center rounded-2xl border-2 px-4 text-left text-[16px] ${
              why === i ? "border-route bg-raised" : "border-line bg-surface"
            }`}
          >
            {step.whyOptions[i]}
          </button>
        ))}
      </div>
      <CheckBar disabled={line === null || why === null} onClick={() => onCheck(line === step.brokenIndex && why === step.whyCorrect)} />
    </div>
  );
}

function FillView({
  step,
  onCheck,
}: {
  step: Extract<WarmupStep, { kind: "fill" }>;
  onCheck: (ok: boolean) => void;
}) {
  const [value, setValue] = useState("");
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onCheck(step.answers.some((a) => norm(a) === norm(value)));
      }}
    >
      <p className="text-[16px] font-bold">{step.prompt}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-[#1b1714] px-3 py-3 font-mono text-[16px] text-[#f6efe6]">
        <span className="whitespace-pre-wrap">{step.before}</span>
        <input
          aria-label="Пропущенный кусочек"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-11 min-w-16 rounded-lg border-2 border-route bg-[#2a241f] px-2 text-[16px] text-[#f6efe6]"
        />
        <span className="whitespace-pre-wrap">{step.after}</span>
      </div>
      <CheckBar disabled={!value.trim()} onClick={() => onCheck(step.answers.some((a) => norm(a) === norm(value)))} />
    </form>
  );
}
