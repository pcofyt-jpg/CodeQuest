import type { WarmupHints } from "@/content/warmup/types";

/** Уровень наводящей подсказки по числу ошибок на текущем шаге. Решение целиком не показываем. */
export function hintLevel(errors: number): 1 | 2 | 3 {
  if (errors <= 1) return 1;
  if (errors === 2) return 2;
  return 3;
}

export function guidingHint(hints: WarmupHints, errors: number): { level: 1 | 2 | 3; text: string; analogous?: WarmupHints["analogous"] } {
  const level = hintLevel(errors);
  if (level === 1) return { level, text: hints.first };
  if (level === 2) return { level, text: hints.second };
  return { level, text: hints.analogous.note, analogous: hints.analogous };
}

/** Подсказки при непройденной автопроверке редактора. Готовый код урока не раскрываем. */
export function editorGuidingHint(
  failCount: number,
  failedMessages: string[],
  firstFix: string | undefined,
): { level: 1 | 2 | 3; text: string; analogous?: { title: string; code: string; note: string } } {
  const focus = failedMessages[0] ?? "проверка";
  if (failCount <= 1) {
    const fix = typeof firstFix === "string" ? firstFix.trim() : "";
    return {
      level: 1,
      text: fix || `Пока не сходится: «${focus}». Посмотри в задании, что именно нужно сделать.`,
    };
  }
  if (failCount === 2) {
    return {
      level: 2,
      text: firstFix
        ? `Смотри на место, где должна появиться нужная деталь. Вопрос: что именно ещё не совпадает с проверкой «${focus}»?`
        : `Найди в коде место, связанное с «${focus}». Что там должно измениться?`,
    };
  }
  return {
    level: 3,
    text: "Разбери похожий случай с другими словами — и допиши свой код.",
    analogous: {
      title: "Похожий случай",
      code: analogousSnippet(focus),
      note: "Имена и данные здесь другие. Перенеси идею на своё задание, не копируя этот пример целиком.",
    },
  };
}

function analogousSnippet(focus: string): string {
  const f = focus.toLowerCase();
  if (f.includes("css") || f.includes("цвет") || f.includes("фон") || f.includes("отступ")) {
    return "h2 {\n  color: teal;\n}";
  }
  if (f.includes("python") || f.includes("робот") || f.includes("программ")) {
    return 'print("Готово")';
  }
  if (f.includes("кнопк") || f.includes("javascript") || f.includes("нажат")) {
    return 'note.textContent = "Шаг сделан";';
  }
  return "<h2>Черновик</h2>\n<p>Короткий текст.</p>";
}
