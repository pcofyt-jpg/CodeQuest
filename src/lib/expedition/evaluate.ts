import type { ExpeditionLevel } from "@/content/expedition/worlds";
import { parseMap } from "@/content/expedition/worlds";
import { stripComments } from "@/lib/checks/sourceChecks";
import type { PyRun } from "@/lib/python/checks";
import type { PyRunResult } from "@/lib/python/prelude";

export type LevelResult = {
  /** результат по каждой карте; после первой неудачной карты остальные не запускаем */
  runs: PyRunResult[];
  /** номер карты, где не дошли до флажка; null — дошли везде */
  failedMap: number | null;
  allGems: boolean;
  lines: number;
  /** почему уровень не засчитан, если Кью всё же дошёл */
  blocked: string | null;
  /** 0 — не дошёл; 1 — дошёл; +1 за все кристаллы; +1 за короткую программу */
  stars: number;
};

/** Строки кода без пустых строк и комментариев. Команды через ; считаются отдельно. */
export function countLines(code: string): number {
  return stripComments(code, "py")
    .split("\n")
    .flatMap((line) => line.split(";"))
    .filter((l) => l.trim() !== "").length;
}

export function meetsMust(code: string, level: ExpeditionLevel): boolean {
  if (!level.must) return true;
  return new RegExp(level.must, "m").test(stripComments(code, "py"));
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
  const mustOk = meetsMust(code, level);
  const gemsOk = !level.needGems || allGems;
  const passed = reached && mustOk && gemsOk;
  const blocked = !reached ? null : !mustOk ? "Для этого уровня нужна обязательная команда из задания." : !gemsOk ? "На этом уровне нужно собрать все кристаллы." : null;
  const stars = passed ? 1 + (allGems ? 1 : 0) + (lines <= level.maxLines ? 1 : 0) : 0;
  return { runs, failedMap: reached ? null : failedMap, allGems, lines, blocked, stars };
}
