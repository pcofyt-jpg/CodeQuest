import { parseProgress, type ProgressData } from "@/lib/progress/store";
import { parseProjects, type Project } from "@/lib/projects/store";

/**
 * Резервная копия: прогресс, проекты, XP и серия дней в одном файле.
 * Нужна, чтобы перенести обучение на другое устройство или не потерять его
 * при очистке браузера. Файл никуда не отправляется — его скачивает и загружает сам пользователь.
 *
 * version остаётся 1: старые файлы без XP и серии дней по-прежнему читаются.
 */
export const BACKUP_KIND = "codequest-backup";
export const MAX_BACKUP_BYTES = 3_000_000;

/** XP и серия дней для файла копии. Очереди разминки и повтора сюда не кладём. */
export type BackupMotivation = {
  xp?: number;
  streakCount?: number;
  lastActiveDate?: string;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function asNonNegInt(v: unknown, max: number): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 ? Math.min(v, max) : null;
}

/** Достаёт XP и серию из файла. Нет полей — null, чтобы не затирать то, что уже на устройстве. */
export function parseBackupMotivation(raw: unknown): BackupMotivation | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const xp = asNonNegInt(data.xp, 1_000_000);
  const streakCount = asNonNegInt(data.streakCount, 10_000);
  if (xp === null && streakCount === null) return null;
  const next: BackupMotivation = {};
  if (xp !== null) next.xp = xp;
  if (streakCount !== null) next.streakCount = streakCount;
  if (typeof data.lastActiveDate === "string" && DATE_RE.test(data.lastActiveDate)) next.lastActiveDate = data.lastActiveDate;
  return next;
}

export function makeBackup(progress: ProgressData, projects: Project[], motivation?: BackupMotivation): string {
  const payload: Record<string, unknown> = {
    kind: BACKUP_KIND,
    version: 1,
    exportedAt: new Date().toISOString(),
    progress,
    projects,
  };
  if (motivation) {
    payload.motivation = {
      xp: motivation.xp,
      streakCount: motivation.streakCount,
      lastActiveDate: motivation.lastActiveDate,
    };
  }
  return JSON.stringify(payload);
}

export type ParsedBackup =
  | { ok: true; progress: ProgressData; projects: Project[]; motivation: BackupMotivation | null }
  | { ok: false; reason: string };

/** Проверяет файл: это наша копия, формат знакомый, данные целы. */
export function parseBackup(text: string): ParsedBackup {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: "Файл слишком большой — это не копия CodeQuest." };
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "Не получается прочитать файл. Выбери файл, который сохранила студия CodeQuest." };
  }
  if (data?.kind !== BACKUP_KIND) return { ok: false, reason: "Это не файл прогресса CodeQuest." };
  if (data.version !== 1) return { ok: false, reason: "Файл сохранён другой версией студии и не подходит." };
  const progress = parseProgress(JSON.stringify(data.progress ?? null));
  const projects = parseProjects(data.projects);
  return { ok: true, progress, projects, motivation: parseBackupMotivation(data.motivation) };
}
