import { allLevels, type ExpeditionWorld } from "@/content/expedition/worlds";

/**
 * Прогресс «Экспедиции Кью»: звёзды и последний код уровней. Только в этом браузере.
 */
export const EXPEDITION_KEY = "codequest:ekspediciya:v1";
export const MAX_LEVEL_CODE = 4000;

export type ExpeditionData = { version: 1; stars: Record<string, number>; code: Record<string, string> };

export const EMPTY_EXPEDITION: ExpeditionData = Object.freeze({ version: 1, stars: {}, code: {} }) as ExpeditionData;

const known = new Set(allLevels.map((x) => x.level.id));

/** Всё незнакомое и испорченное отбрасывается. */
export function parseExpedition(value: unknown): ExpeditionData {
  if (typeof value !== "object" || value === null) return EMPTY_EXPEDITION;
  const data = value as Record<string, unknown>;
  if (data.version !== 1) return EMPTY_EXPEDITION;
  const stars: Record<string, number> = {};
  const code: Record<string, string> = {};
  for (const [id, n] of Object.entries((data.stars ?? {}) as Record<string, unknown>)) {
    if (known.has(id) && Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 3) stars[id] = n as number;
  }
  for (const [id, text] of Object.entries((data.code ?? {}) as Record<string, unknown>)) {
    if (known.has(id) && typeof text === "string" && text.length <= MAX_LEVEL_CODE) code[id] = text;
  }
  return { version: 1, stars, code };
}

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: ExpeditionData | null = null;

function read(): ExpeditionData {
  if (cache) return cache;
  try {
    cache = parseExpedition(JSON.parse(window.localStorage.getItem(EXPEDITION_KEY) ?? "null"));
  } catch {
    cache = EMPTY_EXPEDITION;
  }
  return cache;
}

function write(next: ExpeditionData) {
  cache = next;
  try {
    window.localStorage.setItem(EXPEDITION_KEY, JSON.stringify(next));
  } catch {
    // не сохранилось — игра продолжает работать до перезагрузки
  }
  listeners.forEach((l) => l());
}

export const expeditionStore = {
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  getSnapshot: read,
  /** Звёзды только растут: худшая попытка не портит лучшую. */
  saveStars(id: string, n: number) {
    const cur = read();
    if (!known.has(id) || n <= (cur.stars[id] ?? 0)) return;
    write({ ...cur, stars: { ...cur.stars, [id]: n } });
  },
  saveCode(id: string, text: string) {
    const cur = read();
    if (!known.has(id) || text.length > MAX_LEVEL_CODE || cur.code[id] === text) return;
    write({ ...cur, code: { ...cur.code, [id]: text } });
  },
  replaceAll(data: ExpeditionData) {
    write(data);
  },
  resetAll() {
    write(EMPTY_EXPEDITION);
  },
};

export function isWorldOpen(world: ExpeditionWorld, completed: string[]): boolean {
  return world.requires === null || completed.includes(world.requires);
}

/** Внутри мира уровни идут по порядку: следующий открывает хотя бы одна звезда. */
export function isLevelOpen(world: ExpeditionWorld, index: number, completed: string[], stars: Record<string, number>): boolean {
  const level = world.levels[index];
  if (!level || !isWorldOpen(world, completed)) return false;
  if (index > 0 && (stars[world.levels[index - 1]!.id] ?? 0) <= 0) return false;
  return !level.requiresLesson || completed.includes(level.requiresLesson);
}
