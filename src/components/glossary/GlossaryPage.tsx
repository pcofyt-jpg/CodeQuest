"use client";

import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { GlossaryList } from "./Glossary";

export function GlossaryPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <div className="mx-auto max-w-2xl px-5 pt-3 sm:px-8">
      <h1 className="text-[2rem] leading-tight font-extrabold tracking-tight">Шпаргалка</h1>
      <p className="mt-3 text-[17px] leading-relaxed">
        Всё, что ты уже изучил: что это, как пишется и как выглядит. Новые карточки появляются, когда открываются
        новые уроки.
      </p>
      <div className={`mt-8 ${hydrated ? "" : "opacity-0"}`}>
        <GlossaryList completed={progress.completed} />
      </div>
    </div>
  );
}
