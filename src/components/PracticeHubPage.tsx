"use client";

import Link from "next/link";
import { DailyWarmup } from "@/components/DailyWarmup";
import { templates } from "@/content/templates";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { useProjects } from "@/lib/projects/useProjects";

/** Раздел «Практика»: разминка, проекты и шпаргалка. */
export function PracticeHubPage() {
  const hydrated = useHydrated();
  const progress = useProgress();
  const projects = useProjects();
  const doneCount = progress.completed.length;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-3 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Практика</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Повтори пройденное, открой шпаргалку или собери свой проект без проверок.
        </p>
      </div>

      {hydrated && doneCount > 0 && <DailyWarmup completed={progress.completed} />}

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/proekty/" className="flex min-h-11 flex-col rounded-3xl border border-line bg-surface p-5">
          <span className="text-lg font-extrabold">Мои проекты</span>
          <span className="mt-1 text-[15px] text-muted">
            Свободная студия и {templates.length} {templates.length === 1 ? "шаблон" : templates.length < 5 ? "шаблона" : "шаблонов"}.
            {hydrated ? ` Сейчас проектов: ${projects.length}.` : ""}
          </span>
        </Link>
        <Link href="/shpargalka/" className="flex min-h-11 flex-col rounded-3xl border border-line bg-surface p-5">
          <span className="text-lg font-extrabold">Шпаргалка</span>
          <span className="mt-1 text-[15px] text-muted">Понятия из открытых уроков: как пишется и как выглядит.</span>
        </Link>
      </section>
    </main>
  );
}
