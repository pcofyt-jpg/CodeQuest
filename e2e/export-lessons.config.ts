import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** Не тест сайта: выгружает уроки и уровни в e2e/.lessons.json для test_every_lesson.py. */
export default defineConfig({
  root: fileURLToPath(new URL("..", import.meta.url)),
  resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
  test: { include: ["e2e/export-lessons.ts"], environment: "node" },
});
