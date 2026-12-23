import { isReviewId, isWarmupProgressId, lessonReviewId, warmupStepId } from "./ids";

/**
 * Мягкая мотивация CQ-055. Только безличные технические данные в этом браузере.
 *
 * Ключ: `codequest:motivation:v1` (общий префикс CodeQuest).
 *
 * Ровно пять полей данных плюс version:
 *   xp              — целое >= 0, никогда не уменьшается
 *   streakCount     — целое >= 0, длина серии календарных дней
 *   lastActiveDate  — одна строка `YYYY-MM-DD` (без времени, пояса и истории дат)
 *   warmupProgress  — id пройденных разминок и шагов (`slug` или `slug:index`)
 *   reviewQueue     — только id `lesson:slug` / `warmup:slug:index`
 *
 * Запрещено: имя, ответы, код, счётчики ошибок, свободный ввод, PII.
 * Эти поля нельзя класть в URL, postMessage наружу и запрос наставника.
 * В файл резервной копии попадают только XP, серия дней и дата последней активности.
 * Чтение и запись всегда в try/catch: приватный режим iOS не должен ронять урок.
 */

export const MOTIVATION_KEY = "codequest:motivation:v1";

export type MotivationData = {
  version: 1;
  xp: number;
  streakCount: number;
  lastActiveDate: string;
  warmupProgress: string[];
  reviewQueue: string[];
};

export const EMPTY_MOTIVATION: MotivationData = Object.freeze({
  version: 1,
  xp: 0,
  streakCount: 0,
  lastActiveDate: "",
  warmupProgress: [],
  reviewQueue: [],
}) as MotivationData;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function emptyMotivation(): MotivationData {
  return {
    version: 1,
    xp: 0,
    streakCount: 0,
    lastActiveDate: "",
    warmupProgress: [],
    reviewQueue: [],
  };
}

function asNonNegInt(v: unknown, max: number): number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0;
}

function asDate(v: unknown): string {
  return typeof v === "string" && DATE_RE.test(v) ? v : "";
}

function filterIds(v: unknown, ok: (id: string) => boolean, max: number): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((s): s is string => typeof s === "string" && ok(s)))].slice(0, max);
}

/** Разбор хранилища: битый JSON, отрицательные числа и HTML-полезная нагрузка отбрасываются. */
export function parseMotivation(raw: string | null): MotivationData {
  if (!raw) return emptyMotivation();
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || data.version !== 1) return emptyMotivation();
    return {
      version: 1,
      xp: asNonNegInt(data.xp, 1_000_000),
      streakCount: asNonNegInt(data.streakCount, 10_000),
      lastActiveDate: asDate(data.lastActiveDate),
      warmupProgress: filterIds(data.warmupProgress, isWarmupProgressId, 800),
      reviewQueue: filterIds(data.reviewQueue, isReviewId, 500),
    };
  } catch {
    return emptyMotivation();
  }
}

/** Локальная календарная дата браузера: только YYYY-MM-DD. */
export function localDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function yesterdayKey(today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(y!, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() - 1);
  return localDateKey(dt);
}

export function nextStreak(prevDate: string, prevCount: number, today: string): number {
  if (!DATE_RE.test(today)) return Math.max(0, prevCount);
  if (!prevDate) return 1;
  if (prevDate === today) return Math.max(1, prevCount);
  if (prevDate === yesterdayKey(today)) return Math.max(1, prevCount) + 1;
  return 1;
}

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: MotivationData | null = null;

function read(): MotivationData {
  if (cache) return cache;
  try {
    cache = parseMotivation(window.localStorage.getItem(MOTIVATION_KEY));
  } catch {
    cache = emptyMotivation();
  }
  return cache;
}

function write(next: MotivationData) {
  cache = next;
  try {
    window.localStorage.setItem(MOTIVATION_KEY, JSON.stringify(next));
  } catch {
    // iOS private mode / quota: урок продолжает работать в памяти вкладки
  }
  listeners.forEach((l) => l());
}

function touch(cur: MotivationData, today = localDateKey()): MotivationData {
  const date = DATE_RE.test(today) ? today : localDateKey();
  return {
    ...cur,
    streakCount: nextStreak(cur.lastActiveDate, cur.streakCount, date),
    lastActiveDate: date,
  };
}

export const motivationStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === MOTIVATION_KEY) {
        cache = null;
        listener();
      }
    };
    try {
      window.addEventListener("storage", onStorage);
    } catch {
      // нет window
    }
    return () => {
      listeners.delete(listener);
      try {
        window.removeEventListener("storage", onStorage);
      } catch {
        // ignore
      }
    };
  },
  getSnapshot: read,
  getServerSnapshot: () => EMPTY_MOTIVATION,

  touchActivity(today = localDateKey()) {
    write(touch(read(), today));
  },

  markWarmupStep(slug: string, index: number) {
    const id = warmupStepId(slug, index);
    if (!isWarmupProgressId(id)) return;
    const cur = touch(read());
    if (cur.warmupProgress.includes(id)) {
      write(cur);
      return;
    }
    write({ ...cur, xp: cur.xp + 10, warmupProgress: [...cur.warmupProgress, id] });
  },

  markWarmupDone(slug: string) {
    if (!isWarmupProgressId(slug)) return;
    const cur = touch(read());
    const warmupProgress = cur.warmupProgress.includes(slug) ? cur.warmupProgress : [...cur.warmupProgress, slug];
    write({ ...cur, warmupProgress });
  },

  warmupDone(slug: string): boolean {
    return read().warmupProgress.includes(slug);
  },

  warmupStepDone(slug: string, index: number): boolean {
    return read().warmupProgress.includes(warmupStepId(slug, index));
  },

  firstOpenWarmupStep(slug: string, total: number): number {
    const done = read().warmupProgress;
    for (let i = 0; i < total; i++) {
      if (!done.includes(warmupStepId(slug, i))) return i;
    }
    return Math.max(0, total - 1);
  },

  /** Урок пройден: +20 XP один раз, пока slug ещё не был в прогрессе уроков. */
  markLessonPassed(slug: string, alreadyCompleted: boolean) {
    if (!isWarmupProgressId(slug)) return;
    const cur = touch(read());
    write(alreadyCompleted ? cur : { ...cur, xp: cur.xp + 20 });
  },

  markReview(id: string) {
    if (!isReviewId(id)) return;
    const cur = read();
    if (cur.reviewQueue.includes(id)) return;
    write({ ...cur, reviewQueue: [...cur.reviewQueue, id].slice(-500) });
  },

  /** Чистый успешный повтор: убрать id из очереди, ребёнку счётчик не показываем. */
  clearReview(id: string) {
    const cur = read();
    if (!cur.reviewQueue.includes(id)) return;
    write({ ...cur, reviewQueue: cur.reviewQueue.filter((x) => x !== id) });
  },

  hasStoredData(): boolean {
    try {
      return window.localStorage.getItem(MOTIVATION_KEY) != null;
    } catch {
      return false;
    }
  },

  /**
   * Перенос XP и серии дней из файла копии.
   * Разминки и очередь повтора на устройстве не трогаем.
   */
  applyBackupMotivation(next: { xp?: number; streakCount?: number; lastActiveDate?: string }) {
    const cur = read();
    write({
      ...cur,
      xp: next.xp === undefined ? cur.xp : asNonNegInt(next.xp, 1_000_000),
      streakCount: next.streakCount === undefined ? cur.streakCount : asNonNegInt(next.streakCount, 10_000),
      lastActiveDate: next.lastActiveDate === undefined ? cur.lastActiveDate : asDate(next.lastActiveDate),
    });
  },

  resetAll() {
    cache = emptyMotivation();
    try {
      window.localStorage.removeItem(MOTIVATION_KEY);
    } catch {
      // ignore
    }
    try {
      window.localStorage.setItem(MOTIVATION_KEY, JSON.stringify(emptyMotivation()));
    } catch {
      // ignore
    }
    listeners.forEach((l) => l());
  },
};

export { lessonReviewId };
