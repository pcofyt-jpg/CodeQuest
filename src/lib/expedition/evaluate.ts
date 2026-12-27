import type { ExpeditionLevel } from "@/content/expedition/worlds";
import { parseMap } from "@/content/expedition/worlds";
import type { PyRun } from "@/lib/python/checks";
import type { PyRunResult } from "@/lib/python/prelude";

export type LevelResult = {
  /** результат по каждой карте; после первой неудачной карты остальные не запускаем */
  runs: PyRunResult[];
  /** номер карты, где не дошли до флажка; null — дошли везде */
  failedMap: number | null;
  allGems: boolean;
  lines: number;
  /** 0 — не дошёл; 1 — дошёл; +1 за все кристаллы; +1 за короткую программу */
  stars: number;
};

/** Строки кода без пустых строк и комментариев. */
export function countLines(code: string): number {
  return code.split("\n").filter((l) => l.trim() !== "" && !l.trim().startsWith("#")).length;
}

export async function evaluateLevel(run: PyRun, code: string, level: ExpeditionLevel): Promise<LevelResult> {
  const runs: PyRunResult[] = [];
  let failedMap: number | null = null;
  for (let i = 0; i < level.maps.length; i++) {
    const r = await run(code, [], parseMap(level.maps[i]!));
    runs.push(r);
    if (r.error || r.timedOut || !r.robot?.atGoal) {
      failedMap = i;
      break;
    }
  }
  const reached = failedMap === null;
  const allGems = reached && runs.every((r) => r.robot!.gems === r.robot!.totalGems);
  const lines = countLines(code);
  const stars = reached ? 1 + (allGems ? 1 : 0) + (lines <= level.maxLines ? 1 : 0) : 0;
  return { runs, failedMap, allGems, lines, stars };
}
