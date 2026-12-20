/** Микро-шаги «Мобильной разминки» CQ-053. Примеры не повторяют решение редактора дословно. */

export type WarmupHints = {
  /** 1-я ошибка: почему этот выбор не работает */
  first: string;
  /** 2-я ошибка: на какую часть смотреть + короткий вопрос */
  second: string;
  /** 3-я+: похожий случай с другими именами и данными */
  analogous: { title: string; code: string; note: string };
};

type WarmupBase = {
  id: string;
  hints: WarmupHints;
  explain: string;
};

export type WarmupPredict = WarmupBase & {
  kind: "predict";
  idea: string[];
  code: string;
  question: string;
  options: string[];
  correct: number;
};

export type WarmupOrder = WarmupBase & {
  kind: "order";
  prompt: string;
  lines: string[];
};

export type WarmupBroken = WarmupBase & {
  kind: "broken";
  prompt: string;
  lines: string[];
  brokenIndex: number;
  whyOptions: string[];
  whyCorrect: number;
};

export type WarmupChips = WarmupBase & {
  kind: "chips";
  prompt: string;
  chips: string[];
};

export type WarmupFill = WarmupBase & {
  kind: "fill";
  prompt: string;
  before: string;
  after: string;
  answers: string[];
};

export type WarmupStep = WarmupPredict | WarmupOrder | WarmupBroken | WarmupChips | WarmupFill;

export type LessonWarmup = {
  slug: string;
  steps: WarmupStep[];
};
