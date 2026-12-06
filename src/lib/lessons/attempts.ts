import type { ProjectFiles } from "@/content/lessons/types";

/**
 * Неудачные проверки урока — для «Разбора решения».
 * Только в памяти вкладки: перезагрузка, уход из урока и «Начать урок заново» обнуляют счётчик.
 * В localStorage счётчик не пишется.
 *
 * Неудача — непройденная проверка, если код изменился с прошлой проверки
 * (или с кода на момент открытия). Повтор без правок не считается и не сбрасывает счётчик.
 * «Изменил и вернул как было» — это не изменение.
 */
type AttemptState = { count: number; baseline: string; reviewDespiteComplete: boolean };

const states = new Map<string, AttemptState>();
const listeners = new Set<() => void>();

function snapshot(files: ProjectFiles): string {
  return JSON.stringify([files.html ?? "", files.css ?? "", files.js ?? "", files.py ?? ""]);
}

function emit() {
  listeners.forEach((l) => l());
}

export const attemptsStore = {
  /** Код в момент открытия урока: с ним сравнивается первая проверка. */
  begin(slug: string, files: ProjectFiles) {
    states.set(slug, { count: 0, baseline: snapshot(files), reviewDespiteComplete: false });
    emit();
  },
  /** «Начать урок заново»: счётчик с нуля, разбор снова возможен при отметке «Завершён». */
  restart(slug: string, files: ProjectFiles) {
    states.set(slug, { count: 0, baseline: snapshot(files), reviewDespiteComplete: true });
    emit();
  },
  /**
   * Результат проверки. Успех обнуляет счётчик и снова прячет разбор у завершённого урока.
   * Неудача увеличивает его, только если файлы урока отличаются от базового снимка.
   */
  noteCheck(slug: string, files: ProjectFiles, passed: boolean) {
    const cur = states.get(slug);
    const baseline = cur?.baseline ?? snapshot(files);
    const count = cur?.count ?? 0;
    const despite = cur?.reviewDespiteComplete ?? false;
    const next = snapshot(files);
    if (passed) states.set(slug, { count: 0, baseline: next, reviewDespiteComplete: false });
    else if (next !== baseline) states.set(slug, { count: count + 1, baseline: next, reviewDespiteComplete: despite });
    emit();
  },
  /** Разбор можно показать у уже завершённого урока — только после «Начать урок заново». */
  allowsReviewDespiteComplete(slug: string): boolean {
    return states.get(slug)?.reviewDespiteComplete ?? false;
  },
  /** Уход из урока. */
  clear(slug: string) {
    states.delete(slug);
    emit();
  },
  get(slug: string): number {
    return states.get(slug)?.count ?? 0;
  },
  subscribe(l: () => void): () => void {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

/** Сколько неудач подряд нужно, чтобы открылся разбор (и все подсказки уже показаны). */
export const REVIEW_AFTER_FAILS = 5;
