"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_STARS } from "@/content/expedition/worlds";
import { useExpedition } from "@/lib/expedition/useExpedition";
import { useHard } from "@/lib/lessons/useHard";
import { useMotivation } from "@/lib/motivation/useMotivation";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { buildReport, reportText } from "@/lib/report/build";

function Items({ title, note, items }: { title: string; note?: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 print:border-0 print:p-0">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {note && <p className="mt-1 text-[15px] text-muted">{note}</p>}
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px]">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </section>
  );
}

/** «Показать взрослому»: одна страница о занятиях. Всё считается в браузере и никуда не отправляется. */
export function AdultReport() {
  const hydrated = useHydrated();
  const progress = useProgress();
  const hard = useHard();
  const { streakCount } = useMotivation();
  const { stars } = useExpedition();
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  if (!hydrated) {
    return (
      <main className="px-5 py-10 text-center text-muted" role="status">
        Собираю сводку…
      </main>
    );
  }

  const r = buildReport(progress, hard);
  const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  const starCount = Object.values(stars).reduce((s, n) => s + n, 0);
  const empty = r.done === 0 && hard.length === 0;
  const noTrouble = r.hardOpen.length + r.hardPassed.length + r.weakQuiz.length === 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText(r, date));
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-5 pt-3 pb-10 sm:px-8">
      <div>
        <h1 className="text-[2rem] leading-tight font-extrabold">Показать взрослому</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Сводка собрана в этом браузере и никуда не отправляется. Имени, кода и ответов здесь нет.
        </p>
      </div>

      <section className="rounded-3xl border border-[#f0d2a4] bg-[#ffe7c2] p-5 print:border-0 print:bg-white print:p-0">
        <p className="text-sm font-bold">{date}</p>
        <p className="mt-1 text-[1.6rem] leading-tight font-extrabold">
          Пройдено уроков: {r.done} из {r.total}
        </p>
        {r.skipped > 0 && <p className="mt-1 text-[15px]">Из них засчитано входной проверкой, без решения: {r.skipped}.</p>}
        <ul className="mt-3 space-y-1 text-[16px]">
          {r.courses.map((c) => (
            <li key={c.id}>
              <b>{c.title}</b>: {c.done} из {c.total}
              {c.now && `, сейчас глава «${c.now}»`}
            </li>
          ))}
          {streakCount > 1 && <li>Занятия подряд: {streakCount} дн.</li>}
          {starCount > 0 && (
            <li>
              Звёзды в «Экспедиции Кью»: {starCount} из {MAX_STARS}
            </li>
          )}
        </ul>
      </section>

      {empty ? (
        <p className="text-[16px]">
          Пока пусто: сводка появится после первого урока.{" "}
          <Link href="/obuchenie/" className="font-semibold text-route underline underline-offset-4">
            К урокам
          </Link>
        </p>
      ) : (
        <>
          <Items title="Нужна помощь" note="Урок не получился три раза или больше и пока не пройден. Можно сесть и прочитать задание вместе." items={r.hardOpen} />
          <Items title="Было трудно, но получилось" note="Попросите показать это решение: гордиться есть чем." items={r.hardPassed} />
          <Items title="Стоит повторить" note="В тесте после урока с первого раза верна половина ответов или меньше." items={r.weakQuiz} />
          {noTrouble && <p className="rounded-3xl border border-line bg-surface p-5 text-[16px]">Трудных мест пока не видно.</p>}

          {r.last && (
            <section className="rounded-3xl border border-line bg-surface p-5 print:border-0 print:p-0">
              <h2 className="text-lg font-extrabold">О чём спросить сегодня</h2>
              <p className="mt-1 text-[16px]">Последний решённый урок: «{r.last.title}».</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px]">
                <li>«Покажи, что у тебя получилось. Какая строка здесь самая важная?»</li>
                <li>«Что будет, если её убрать? Давай проверим».</li>
                <li>«Объясни мне одну вещь из урока так, будто я слышу о ней впервые».</li>
              </ul>
              <p className="mt-3 text-[15px] font-semibold">Подсказка для вас: главное в этом уроке</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] text-muted">
                {r.last.learned.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          <Items title="Уже умеет" items={r.skills} />
        </>
      )}

      <div className={`flex-wrap gap-3 print:hidden ${empty ? "hidden" : "flex"}`}>
        <button type="button" onClick={copy} className="btn-primary min-h-12 rounded-2xl px-5 text-[16px] font-extrabold text-white">
          Скопировать текстом
        </button>
        <button type="button" onClick={() => window.print()} className="min-h-12 rounded-2xl border border-line-strong bg-surface px-5 text-[16px] font-semibold">
          Распечатать
        </button>
      </div>
      {copied && (
        <p role="status" className="text-[15px] print:hidden">
          {copied === "ok" ? "Скопировано. Вставьте текст куда нужно." : "Скопировать не вышло. Страницу можно распечатать."}
        </p>
      )}
    </main>
  );
}
