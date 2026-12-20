import { lessons } from "@/content/lessons/catalog";
import { buildWarmup } from "./build";
import type { LessonWarmup } from "./types";

const cache = new Map<string, LessonWarmup>();

export function getWarmup(slug: string): LessonWarmup | undefined {
  const hit = cache.get(slug);
  if (hit) return hit;
  const lesson = lessons.find((l) => l.slug === slug);
  if (!lesson) return undefined;
  const built = buildWarmup(lesson);
  cache.set(slug, built);
  return built;
}

export function allWarmups(): LessonWarmup[] {
  return lessons.map((l) => getWarmup(l.slug)!);
}
