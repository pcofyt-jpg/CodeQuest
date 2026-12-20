"use client";

import { MentorBox } from "@/components/mentor/MentorBox";
import type { MentorRequest } from "@/lib/mentor/client";

export type ConsoleEntry = {
  id: number;
  level: "log" | "info" | "warn" | "error" | "alert";
  text: string;
  /** объяснение для ребёнка (для ошибок) */
  explanation?: string;
  /** строка в коде, если известна */
  line?: number | null;
  /** файл этой строки; по умолчанию JavaScript */
  file?: "html" | "css" | "js";
};

const levelStyle: Record<ConsoleEntry["level"], string> = {
  log: "text-[#f6efe6]",
  info: "text-[#f6efe6]",
  alert: "text-[#f6efe6]",
  warn: "bg-[#3a312b] text-[#ffe7c2]",
  error: "bg-[#3a2420] text-[#ffd2c8]",
};

type Props = {
  entries: ConsoleEntry[];
  onJumpToLine: (line: number, file?: "html" | "css" | "js") => void;
  /** запрос к наставнику для записи с ошибкой; без него кнопки наставника нет */
  mentorRequest?: (entry: ConsoleEntry) => MentorRequest;
};

export function ConsolePanel({ entries, onJumpToLine, mentorRequest }: Props) {
  return (
    <section aria-label="Консоль" className="flex max-h-[40%] min-h-[96px] flex-col border-t border-[#3a312b] bg-[#1b1714] text-[#f6efe6]">
      <h2 className="px-4 pt-2 pb-1 text-sm font-semibold text-[#d9cbbd]">Консоль</h2>
      <ol
        aria-live="polite"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-2 font-mono text-[16px] leading-relaxed"
      >
        {entries.length === 0 ? (
          <li className="px-2 font-sans text-sm text-[#d9cbbd]">
            Здесь появятся сообщения из console.log и ошибки. Пока всё спокойно.
          </li>
        ) : (
          entries.map((e) => (
            <li key={e.id} className={`rounded-lg px-2 py-1 ${levelStyle[e.level]}`}>
              {e.explanation && <p className="mb-0.5 font-sans text-sm font-medium text-ink">{e.explanation}</p>}
              <p className="break-words whitespace-pre-wrap">
                {e.level === "alert" && <span className="font-sans text-muted">alert: </span>}
                {e.text}
                {e.line != null && (
                  <>
                    {" "}
                    <button
                      type="button"
                      onClick={() => onJumpToLine(e.line!, e.file)}
                      className="font-sans text-sm font-semibold text-route underline underline-offset-2"
                    >
                      строка {e.line}
                    </button>
                  </>
                )}
              </p>
              {e.level === "error" && mentorRequest && (
                <MentorBox label="Спросить наставника" buildRequest={() => mentorRequest(e)} />
              )}
            </li>
          ))
        )}
      </ol>
    </section>
  );
}
