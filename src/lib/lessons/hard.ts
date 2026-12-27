
/**
 * «Было трудно»: адреса уроков, где проверка не прошла три раза или больше.
 * Нужны странице «Показать взрослому» и повторению. Только список адресов уроков в этом браузере:
 * ни кода, ни ответов, ни числа ошибок. Удаляется вместе с прогрессом.
 */
export const HARD_KEY = "codequest:trudno:v1";
export const HARD_AFTER_FAILS = 3;
const MAX = 300;
const EMPTY: string[] = [];

export function parseHard(raw: string | null): string[] {
  try {
    const data = JSON.parse(raw ?? "null") as { version?: unknown; slugs?: unknown } | null;
    if (data?.version !== 1 || !Array.isArray(data.slugs)) return EMPTY;
    return [...new Set(data.slugs.filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{1,60}$/.test(s)))].slice(-MAX);
  } catch {
    return EMPTY;
  }
}

const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    cache = parseHard(window.localStorage.getItem(HARD_KEY));
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(slugs: string[]) {
  cache = slugs;
  try {
    if (slugs.length > 0) window.localStorage.setItem(HARD_KEY, JSON.stringify({ version: 1, slugs }));
    else window.localStorage.removeItem(HARD_KEY);
  } catch {
    // хранилище недоступно — список живёт до перезагрузки
  }
  listeners.forEach((l) => l());
}

export const hardStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  getSnapshot: read,
  mark(slug: string) {
    // Самый свежий — в конце списка.
    if (read().at(-1) !== slug) write([...read().filter((s) => s !== slug), slug].slice(-MAX));
  },
  resetAll() {
    write(EMPTY);
  },
};
