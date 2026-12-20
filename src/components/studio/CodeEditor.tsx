"use client";

import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import { EditorState, type Extension } from "@codemirror/state";
import { HighlightStyle, syntaxHighlighting, syntaxTree } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { Decoration, EditorView, ViewPlugin, keymap, type DecorationSet, type ViewUpdate } from "@codemirror/view";
import { indentMore, indentWithTab, undo } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import type { CodeFile, ProjectFiles } from "@/content/lessons/types";

const languages: Record<CodeFile, () => Extension> = {
  html: () => [html({ autoCloseTags: true }), tagPairs],
  css: () => css(),
  js: () => javascript(),
  py: () => python(),
};

const labels: Record<CodeFile, string> = { html: "HTML", css: "CSS", js: "JavaScript", py: "Python" };

/**
 * Символы над экранной клавиатурой телефона: на ней они спрятаны на втором-третьем экране,
 * а в уроках нужны постоянно. Набор — под язык открытого файла.
 */
const SYMBOLS: Record<CodeFile, string[]> = {
  html: ["<", ">", "</", "/", "=", '"', "#", ".", ":", ";", "-", "!"],
  css: ["{", "}", ":", ";", "#", ".", "-", "(", ")", "%", ",", '"'],
  js: ["(", ")", "{", "}", ";", "=", '"', ".", "[", "]", "+", "<", ">", "!", "'", "#"],
  py: ["(", ")", ":", "=", '"', "'", "[", "]", "+", ",", "#", "_", "<", ">"],
};

/**
 * Подсветка пары тега: курсор на <div> — светится и его </div>.
 * Незакрытый тег светится коралловым — сразу видно, где ошибка.
 * (Наблюдение пилота: ребёнок путал открывающие и закрывающие теги.)
 */
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const pairMark = Decoration.mark({ class: "cm-tag-pair" });
const unpairedMark = Decoration.mark({ class: "cm-tag-unpaired" });

function findTagPair(view: EditorView): DecorationSet {
  const pos = view.state.selection.main.head;
  for (let n = syntaxTree(view.state).resolveInner(pos, -1); n; n = n.parent!) {
    if (n.name === "OpenTag" || n.name === "CloseTag") {
      const el = n.parent;
      if (!el || el.name !== "Element") return Decoration.none;
      const open = el.getChild("OpenTag");
      const close = el.getChild("CloseTag");
      const nameNode = open?.getChild("TagName");
      const name = nameNode ? view.state.sliceDoc(nameNode.from, nameNode.to).toLowerCase() : "";
      if (open && close) return Decoration.set([pairMark.range(open.from, open.to), pairMark.range(close.from, close.to)]);
      if (open && !VOID_TAGS.has(name)) return Decoration.set([unpairedMark.range(open.from, open.to)]);
      return Decoration.none;
    }
    if (n.name === "Element" || n.name === "Document" || !n.parent) break;
  }
  return Decoration.none;
}

const tagPairs = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = findTagPair(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.selectionSet || syntaxTree(u.startState) !== syntaxTree(u.state)) {
        this.decorations = findTagPair(u.view);
      }
    }
  },
  { decorations: (v) => v.decorations },
);

/** Тёмный контрастный редактор, шрифт не меньше 16px — без автозума iOS. */
const theme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "16px", backgroundColor: "#1b1714", color: "#f6efe6" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
    ".cm-content": { padding: "12px 0", caretColor: "#ffb84d" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#ffb84d", borderLeftWidth: "2px" },
    ".cm-gutters": { backgroundColor: "#241e1a", color: "#d9cbbd", borderRight: "1px solid #3a312b" },
    ".cm-activeLine": { backgroundColor: "rgba(255, 184, 77, 0.08)" },
    ".cm-activeLineGutter": { backgroundColor: "rgba(255, 184, 77, 0.12)", color: "#f6efe6" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "rgba(255, 184, 77, 0.28)" },
    ".cm-matchingBracket": { backgroundColor: "rgba(255, 184, 77, 0.2)", outline: "none" },
    ".cm-tag-pair": { backgroundColor: "rgba(255, 184, 77, 0.16)", outline: "1px solid rgba(255, 184, 77, 0.55)", borderRadius: "3px" },
    ".cm-tag-unpaired": { backgroundColor: "rgba(255, 140, 120, 0.16)", outline: "1px solid rgba(255, 140, 120, 0.55)", borderRadius: "3px" },
    ".cm-tooltip": { backgroundColor: "#241e1a", border: "1px solid #3a312b", color: "#f6efe6" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "#3a312b", color: "#f6efe6" },
    ".cm-panels": { backgroundColor: "#1b1714", color: "#f6efe6" },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true },
);

/** Подсветка на тёмном фоне: светлые теги и строки, контраст не ниже 4.5:1. */
const highlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [t.tagName, t.angleBracket], color: "#8ec8ff" },
    { tag: t.attributeName, color: "#ffcc80" },
    { tag: [t.string, t.attributeValue, t.special(t.string)], color: "#9be7b8" },
    { tag: [t.comment, t.lineComment, t.blockComment], color: "#cbbba8", fontStyle: "italic" },
    { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: "#d4c4ff" },
    { tag: [t.number, t.bool, t.null], color: "#ffcc80" },
    { tag: [t.propertyName, t.className], color: "#8ec8ff" },
    { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#8ec8ff" },
    { tag: [t.operator, t.punctuation, t.bracket], color: "#e8dccf" },
    { tag: t.variableName, color: "#f6efe6" },
    { tag: t.invalid, color: "#ffb4a8" },
  ]),
);

// Русские подписи для встроенных панелей редактора.
const phrases = EditorState.phrases.of({
  Find: "Найти",
  Replace: "Заменить",
  next: "далее",
  previous: "назад",
  all: "все",
  "match case": "с учётом регистра",
  regexp: "рег. выражение",
  "by word": "целое слово",
  replace: "заменить",
  "replace all": "заменить все",
  close: "закрыть",
  "Go to line": "Перейти к строке",
  go: "перейти",
  "Control character": "Управляющий символ",
});

function createState(file: CodeFile, doc: string, onChange: (file: CodeFile, value: string) => void) {
  return EditorState.create({
    doc,
    extensions: [
      basicSetup,
      keymap.of([indentWithTab]),
      languages[file](),
      theme,
      highlight,
      phrases,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        "aria-label": `Код ${labels[file]}`,
        spellcheck: "false",
        autocapitalize: "off",
        autocorrect: "off",
      }),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) onChange(file, u.state.doc.toString());
      }),
    ],
  });
}

type Props = {
  files: ProjectFiles;
  active: CodeFile;
  onActiveChange: (file: CodeFile) => void;
  onChange: (file: CodeFile, value: string) => void;
  /** меняется, когда код заменён снаружи (сброс урока) */
  resetKey: number;
  /** строка с ошибкой, к которой нужно перейти */
  jumpTo: { file: CodeFile; line: number; nonce: number } | null;
  /** кнопки справа от вкладок (например, «Картинки») */
  toolbar?: React.ReactNode;
  /** какие файлы показывать вкладками; по умолчанию HTML, CSS и JavaScript */
  fileTabs?: CodeFile[];
  /** показать строку символов (телефон с открытой клавиатурой) */
  showSymbols?: boolean;
  /** редактор получил или потерял фокус */
  onFocusChange?: (focused: boolean) => void;
};

export function CodeEditor({
  files,
  active,
  onActiveChange,
  onChange,
  resetKey,
  jumpTo,
  toolbar,
  fileTabs = ["html", "css", "js"],
  showSymbols = false,
  onFocusChange,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const statesRef = useRef<Partial<Record<CodeFile, EditorState>>>({});
  const activeRef = useRef(active);
  const onChangeRef = useRef(onChange);
  const filesRef = useRef(files);

  useEffect(() => {
    onChangeRef.current = onChange;
    filesRef.current = files;
  });

  const emit = (file: CodeFile, value: string) => onChangeRef.current(file, value);

  const stateFor = (file: CodeFile) => {
    let s = statesRef.current[file];
    if (!s) {
      s = createState(file, filesRef.current[file] ?? "", emit);
      statesRef.current[file] = s;
    }
    return s;
  };

  // Создаём редактор один раз и пересоздаём состояния при сбросе урока.
  useEffect(() => {
    statesRef.current = {};
    const view = new EditorView({ state: stateFor(activeRef.current), parent: hostRef.current! });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // stateFor читает данные из ref-ов, пересоздавать редактор нужно только при сбросе
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  // Переключение вкладки: сохраняем состояние (с историей отмен) и показываем другое.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || activeRef.current === active) return;
    statesRef.current[activeRef.current] = view.state;
    activeRef.current = active;
    view.setState(stateFor(active));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Переход к строке с ошибкой.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !jumpTo || jumpTo.file !== activeRef.current) return;
    const line = Math.min(Math.max(1, jumpTo.line), view.state.doc.lines);
    const pos = view.state.doc.line(line).from;
    view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    view.focus();
  }, [jumpTo]);

  const insert = (text: string) => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch(view.state.replaceSelection(text), { scrollIntoView: true, userEvent: "input.type" });
    view.focus();
  };

  // Кнопки строки символов не должны забирать фокус: иначе клавиатура закроется.
  const keepFocus = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault();

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onFocus={(e) => {
        if ((e.target as HTMLElement).closest(".cm-editor")) onFocusChange?.(true);
      }}
      onBlur={(e) => {
        if ((e.target as HTMLElement).closest(".cm-editor")) onFocusChange?.(false);
      }}
    >
      <div role="tablist" aria-label="Файлы проекта" className="flex min-w-0 gap-0.5 overflow-x-auto border-b border-line px-1.5 pt-2 sm:gap-1 sm:px-2">
        {fileTabs.map((file) => (
          <button
            key={file}
            role="tab"
            type="button"
            aria-selected={active === file}
            onClick={() => onActiveChange(file)}
            className={`shrink-0 rounded-t-lg px-2.5 py-2 text-sm font-semibold transition-colors sm:px-4 ${
              active === file
                ? "border border-b-0 border-line bg-surface text-ink"
                : "text-muted hover:text-ink"
            }`}
          >
            {labels[file]}
          </button>
        ))}
        {toolbar && <div className="ml-auto flex shrink-0 items-center pb-1">{toolbar}</div>}
      </div>
      <div ref={hostRef} className="min-h-0 flex-1 overflow-hidden" />
      {showSymbols && (
        <div
          role="toolbar"
          aria-label="Символы для кода"
          className="flex shrink-0 gap-1 overflow-x-auto border-t border-line bg-raised px-1.5 py-1.5 [scrollbar-width:none]"
        >
          <button
            type="button"
            onPointerDown={keepFocus}
            onMouseDown={keepFocus}
            onClick={() => {
              const view = viewRef.current;
              if (!view) return;
              if (view.state.selection.main.empty) insert(active === "py" ? "    " : "  ");
              else indentMore(view);
            }}
            aria-label="Отступ"
            className="h-10 min-w-12 shrink-0 rounded-lg bg-surface px-2 font-mono text-[15px] text-muted"
          >
            ⇥
          </button>
          {SYMBOLS[active].map((sym) => (
            <button
              key={sym}
              type="button"
              onPointerDown={keepFocus}
              onMouseDown={keepFocus}
              onClick={() => insert(sym)}
              className="h-10 min-w-10 shrink-0 rounded-lg bg-surface px-2 font-mono text-[17px] font-semibold text-ink active:bg-route-soft"
            >
              {sym}
            </button>
          ))}
          <button
            type="button"
            onPointerDown={keepFocus}
            onMouseDown={keepFocus}
            onClick={() => {
              const view = viewRef.current;
              if (view) undo(view);
            }}
            aria-label="Отменить"
            className="h-10 min-w-12 shrink-0 rounded-lg bg-surface px-2 text-[15px] text-muted"
          >
            ↶
          </button>
        </div>
      )}
    </div>
  );
}
