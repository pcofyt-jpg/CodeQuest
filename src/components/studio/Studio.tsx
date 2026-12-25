"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { courseLessons, getLessonIndex, lessons } from "@/content/lessons/catalog";
import { ImagesDrawer } from "@/components/images/ImagesDrawer";
import { PythonPanel, usePythonChecks } from "@/components/python/PythonPanel";
import type { CodeFile, Lesson, ProjectFiles } from "@/content/lessons/types";
import { downloadSite } from "@/lib/export/site";
import { progressStore, type QuizScore } from "@/lib/progress/store";
import { currentLessonIndex, isLessonOpen } from "@/lib/lessons/access";
import { courseLabel, courses } from "@/content/courses";
import { attemptsStore } from "@/lib/lessons/attempts";
import { useHydrated, useProgress } from "@/lib/progress/useProgress";
import { lessonCheckpoint, lessonStarter } from "@/lib/lessons/projectFlow";
import { isProjectReviewLesson } from "@/lib/lessons/solutionReview";
import { GlossaryDrawer, GlossaryProvider } from "@/components/glossary/Glossary";
import { WarmupFlow } from "@/components/warmup/WarmupFlow";
import { getWarmup } from "@/content/warmup/catalog";
import { motivationStore } from "@/lib/motivation/store";
import { lessonReviewId } from "@/lib/motivation/ids";
import { editorGuidingHint } from "@/lib/motivation/hints";
import { CodeEditor } from "./CodeEditor";
import { ResultPanel } from "./ResultPanel";
import { usePreviewSession } from "./usePreviewSession";
import { LessonPanel } from "./LessonPanel";
import { StudioHeader } from "./StudioHeader";
import { LessonTopBar } from "./LessonTopBar";
import { FeedbackSheet } from "./FeedbackSheet";
import { useCheckRunner } from "./useCheckRunner";
import { useScreenKeyboard } from "./useScreenKeyboard";
import { TaskStrip } from "./TaskStrip";

const DRAFT_DELAY_MS = 800;

type MobileView = "lesson" | "code" | "result";

export function Studio({ slug }: { slug: string }) {
  const hydrated = useHydrated();
  const progress = useProgress();
  const index = getLessonIndex(slug);
  const lesson = lessons[index]!;

  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-paper text-muted" role="status">
        Открываю студию…
      </div>
    );
  }

  if (!isLessonOpen(index, progress.completed)) {
    // Первый урок курса ждёт весь предыдущий курс, остальные — предыдущий урок.
    const firstInCourse = lessons[index - 1]?.course !== lesson.course;
    const prev = firstInCourse ? lessons[currentLessonIndex(progress.completed)]! : lessons[index - 1]!;
    const needCourse = courses.find((c) => c.id === courses.find((x) => x.id === lesson.course)?.requires);
    return (
      <div className="flex h-dvh flex-col bg-paper">
        <StudioHeader currentIndex={index} completed={progress.completed} />
        <main className="m-auto max-w-md p-6 text-center">
          <h1 className="text-2xl font-bold">Урок {lesson.number} пока закрыт</h1>
          <p className="mt-3 text-[17px]">
            {firstInCourse && needCourse
              ? `Этот курс откроется, когда ты пройдёшь курс «${needCourse.title}».`
              : `Он откроется, когда ты пройдёшь урок ${prev.number} «${prev.title}».`}
          </p>
          <Link
            href={`/learn/${prev.slug}`}
            className="mt-6 inline-flex rounded-xl bg-route px-6 py-3 font-semibold text-on-accent"
          >
            Перейти к уроку {prev.number}
          </Link>
        </main>
      </div>
    );
  }

  const results = Object.fromEntries(Object.entries(progress.results).map(([k, v]) => [k, v.files]));
  const starter = lessonStarter(lessons, index, results);
  const completedLesson = progress.completed.includes(slug);
  const warmupReady = completedLesson || motivationStore.warmupDone(slug);

  return (
    <LessonGate
      key={slug}
      lesson={lesson}
      index={index}
      completedSlugs={progress.completed}
      starter={starter}
      checkpoint={lessonCheckpoint(lessons, index)}
      initialFiles={progress.drafts[slug]?.files ?? starter}
      quizScore={progress.quiz[slug]}
      startInEditor={warmupReady}
    />
  );
}

type WorkspaceProps = {
  lesson: Lesson;
  index: number;
  completedSlugs: string[];
  /** стартовый код урока: для сквозного проекта — продолжение прошлого урока */
  starter: ProjectFiles;
  checkpoint: ProjectFiles | null;
  initialFiles: ProjectFiles;
  quizScore: QuizScore | undefined;
};

function LessonGate(props: WorkspaceProps & { startInEditor: boolean }) {
  const [inEditor, setInEditor] = useState(props.startInEditor);
  if (!inEditor) {
    return (
      <WarmupFlow
        lesson={props.lesson}
        onDone={() => setInEditor(true)}
        onSkip={() => setInEditor(true)}
      />
    );
  }
  return <Workspace {...props} />;
}

function Workspace({ lesson, index, completedSlugs, starter, checkpoint, initialFiles, quizScore }: WorkspaceProps) {
  // Стартовый код фиксируем при открытии урока: он не должен меняться,
  // пока ребёнок работает (например, после сохранения результата этого же урока).
  const [lessonStart] = useState(starter);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);
  const [glossaryTerm, setGlossaryTerm] = useState<string | null>(null);
  const glossaryApi = useMemo(
    () => ({
      openTerm: (id: string) => {
        setGlossaryTerm(id);
        setGlossaryOpen(true);
      },
      prefer: lesson.lang === "python" ? ("py" as const) : ("web" as const),
    }),
    [lesson.lang],
  );
  const [files, setFiles] = useState<ProjectFiles>(initialFiles);
  const openedFiles = useRef(initialFiles);
  const isPython = lesson.lang === "python";
  const [activeFile, setActiveFile] = useState<CodeFile>(isPython ? "py" : lesson.focusFile);
  const [hintsShown, setHintsShown] = useState(0);
  const [mobileView, setMobileView] = useState<MobileView>("lesson");
  const [resetKey, setResetKey] = useState(0);
  const [jumpTo, setJumpTo] = useState<{ file: CodeFile; line: number; nonce: number } | null>(null);
  const webChecks = useCheckRunner();
  const pyChecks = usePythonChecks(lesson.robot ?? null);
  const runner = isPython ? { ...pyChecks, frame: null } : webChecks;
  const session = usePreviewSession(files);
  // Телефон: пока открыта клавиатура, прячем шапку и нижние вкладки — весь экран отдаём коду.
  const keyboard = useScreenKeyboard();
  const [editorFocused, setEditorFocused] = useState(false);
  const typing = keyboard.open && mobileView === "code";
  const [guideDismissed, setGuideDismissed] = useState(false);
  const [completeDismissed, setCompleteDismissed] = useState(false);
  const warmupCount = getWarmup(lesson.slug)?.steps.length ?? 2;
  const stepTotal = warmupCount + 1;

  // Сохраняем черновик в этом браузере.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const unchanged = (Object.keys(files) as CodeFile[]).every((k) => files[k] === lessonStart[k]);
      if (unchanged) progressStore.clearDraft(lesson.slug);
      else progressStore.saveDraft(lesson.slug, files);
    }, DRAFT_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [files, lesson, lessonStart]);

  // Счётчик разбора живёт только в памяти: открытие фиксирует код, уход из урока его стирает.
  useEffect(() => {
    attemptsStore.begin(lesson.slug, openedFiles.current);
    return () => attemptsStore.clear(lesson.slug);
  }, [lesson.slug]);

  // Засчитываем урок, когда все проверки пройдены; неудачи считаем для «Разбора решения».
  useEffect(() => {
    if (runner.outcome.status === "done" && runner.outcome.passed) {
      const already = completedSlugs.includes(lesson.slug);
      progressStore.markCompleted(lesson.slug, runner.outcome.files);
      attemptsStore.noteCheck(lesson.slug, runner.outcome.files, true);
      motivationStore.markLessonPassed(lesson.slug, already);
      motivationStore.clearReview(lessonReviewId(lesson.slug));
    } else if (runner.outcome.status === "done") {
      attemptsStore.noteCheck(lesson.slug, runner.outcome.files, false);
      if (attemptsStore.get(lesson.slug) >= 3) motivationStore.markReview(lessonReviewId(lesson.slug));
    }
  }, [runner.outcome, lesson.slug, completedSlugs]);
  const failedAttempts = useSyncExternalStore(
    attemptsStore.subscribe,
    () => attemptsStore.get(lesson.slug),
    () => 0,
  );
  const editorFails = failedAttempts;
  const guideOpen = runner.outcome.status === "done" && !runner.outcome.passed && !guideDismissed;
  const showComplete = runner.outcome.status === "done" && runner.outcome.passed && !completeDismissed;
  const reviewAfterRestart = useSyncExternalStore(
    attemptsStore.subscribe,
    () => attemptsStore.allowsReviewDespiteComplete(lesson.slug),
    () => false,
  );

  const handleChange = useCallback((file: CodeFile, value: string) => {
    setFiles((f) => (f[file] === value ? f : { ...f, [file]: value }));
  }, []);

  const replaceCode = (next: ProjectFiles) => {
    setFiles(next);
    session.restart(next);
    setActiveFile(isPython ? "py" : lesson.focusFile);
    setResetKey((k) => k + 1);
    runner.reset();
  };

  const handleReset = () => {
    replaceCode(lessonStart);
    progressStore.clearDraft(lesson.slug);
    attemptsStore.restart(lesson.slug, lessonStart);
  };

  const plusBaseline =
    isProjectReviewLesson(lesson.slug) && lesson.track === "project"
      ? (checkpoint ?? lesson.starter ?? lessonStart)
      : files;

  const handleCheckpoint = checkpoint ? () => replaceCode(checkpoint) : null;

  const handleCheck = () => {
    setGuideDismissed(false);
    setCompleteDismissed(false);
    if (isPython) void pyChecks.start(files, lesson.checks);
    else webChecks.start(files, lesson.checks, lesson.checkWidth, lesson.checkStorage);
    setMobileView("lesson");
  };

  const jumpToJsLine = (line: number, file: "html" | "css" | "js" = "js") => {
    setActiveFile(file);
    setJumpTo({ file, line, nonce: Date.now() });
    setMobileView("code");
  };

  const panel = (view: MobileView) =>
    `${mobileView === view ? "flex" : "hidden"} lg:flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface`;

  const nextLesson = lessons[index + 1] ?? null;

  return (
    <GlossaryProvider value={glossaryApi}>
    <div
      className={`flex flex-col bg-paper ${typing ? "fixed inset-x-0 top-0 pt-[env(safe-area-inset-top)] lg:static lg:h-dvh lg:pt-0" : "h-dvh"}`}
      style={typing ? { top: keyboard.offsetTop, height: keyboard.height } : undefined}
    >
      <div className={typing ? "hidden lg:block" : undefined}>
        <LessonTopBar
          courseId={lesson.course}
          step={stepTotal}
          total={stepTotal}
          coding
          showSkip={false}
          onOpenGlossary={() => {
            setGlossaryTerm(null);
            setGlossaryOpen(true);
          }}
        />
        <div className="hidden lg:block">
          <StudioHeader
            currentIndex={index}
            completed={completedSlugs}
            onOpenGlossary={() => {
              setGlossaryTerm(null);
              setGlossaryOpen(true);
            }}
          />
        </div>
      </div>

      <main
        className={`grid min-h-0 flex-1 grid-rows-1 gap-3 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)_minmax(0,1fr)] lg:p-3 ${
          typing ? "p-0" : "p-2 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:p-3 sm:pb-[calc(4.75rem+env(safe-area-inset-bottom))]"
        }`}
      >
        <section aria-label="Урок" className={panel("lesson")}>
          <LessonPanel
            lesson={lesson}
            total={courseLessons(lesson.course).length}
            courseTag={(() => {
              const c = courses.find((x) => x.id === lesson.course);
              return c ? courseLabel(c) : undefined;
            })()}
            completed={completedSlugs.includes(lesson.slug)}
            nextLesson={nextLesson}
            hintsShown={hintsShown}
            failedAttempts={failedAttempts}
            currentFiles={files}
            plusBaseline={plusBaseline}
            reviewAfterRestart={reviewAfterRestart}
            onShowHint={() => setHintsShown((n) => Math.min(n + 1, lesson.hints.length))}
            outcome={runner.outcome}
            onCheck={handleCheck}
            onReset={handleReset}
            onCheckpoint={handleCheckpoint}
            quizScore={quizScore}
            onQuizFinish={(score) => progressStore.saveQuiz(lesson.slug, score)}
            mentorCheckRequest={isPython ? undefined : (failed) => ({
              mode: "check-help",
              files,
              lesson: { title: lesson.title, goal: lesson.goal },
              failedChecks: failed.map((r) => ({ message: r.message })),
            })}
          />
        </section>

        <section aria-label="Редактор кода" className={panel("code")}>
          {!typing && <TaskStrip lesson={lesson} />}
          <CodeEditor
            showSymbols={typing && editorFocused}
            onFocusChange={setEditorFocused}
            files={files}
            active={activeFile}
            onActiveChange={setActiveFile}
            onChange={handleChange}
            resetKey={resetKey}
            jumpTo={jumpTo}
            fileTabs={isPython ? ["py"] : undefined}
            toolbar={
              isPython ? null : (
                <button
                  type="button"
                  onClick={() => setImagesOpen(true)}
                  className="rounded-lg px-2 py-1 text-sm font-semibold text-route hover:bg-route-soft"
                >
                  Картинки
                </button>
              )
            }
          />
        </section>

        <section aria-label="Результат" className={panel("result")}>
          {isPython ? (
            <PythonPanel
              code={files.py ?? ""}
              level={lesson.robot ?? null}
              needsInput={lesson.checks.some((c) => c.kind === "pyOutput" && c.stdin.length > 0)}
              defaultInput={(lesson.checks.find((c) => c.kind === "pyOutput" && c.stdin.length > 0) as { stdin?: string[] } | undefined)?.stdin?.join("\n") ?? ""}
              onJumpToLine={(line) => {
                setActiveFile("py");
                setJumpTo({ file: "py", line, nonce: Date.now() });
                setMobileView("code");
              }}
            />
          ) : (
            <ResultPanel
              session={session}
              title={`Результат урока ${lesson.number}`}
              onRestart={() => session.restart(files)}
              onJumpToLine={jumpToJsLine}
              mentorRequest={(entry) => ({
                mode: "explain-error",
                files,
                lesson: { title: lesson.title, goal: lesson.goal },
                error: { message: entry.text, line: entry.line },
              })}
              actions={
                lesson.track === "project" ? (
                  <button
                    type="button"
                    onClick={() => downloadSite("Мой сайт", files)}
                    className="rounded-lg px-2 py-1 text-sm font-semibold text-route hover:bg-route-soft"
                  >
                    Скачать сайт
                  </button>
                ) : null
              }
            />
          )}
        </section>
      </main>

      <nav
        aria-label="Разделы студии"
        className={`fixed inset-x-0 bottom-0 items-center gap-1 border-t border-line bg-surface px-1 pb-[env(safe-area-inset-bottom)] lg:hidden ${
          typing ? "hidden" : "flex"
        }`}
      >
        {(
          [
            ["lesson", "Задание"],
            ["code", "Код"],
            ["result", "Результат"],
          ] as const
        ).map(([view, label]) => (
          <button
            key={view}
            type="button"
            aria-pressed={mobileView === view}
            onClick={() => setMobileView(view)}
            className={`flex h-16 min-w-0 flex-1 items-center justify-center text-[13px] font-semibold sm:text-[15px] ${
              mobileView === view ? "text-route" : "text-muted"
            }`}
          >
            <span
              className={`rounded-full px-2 py-1.5 sm:px-3 ${mobileView === view ? "bg-route-soft" : ""}`}
            >
              {label}
              {view === "result" && session.entries.some((e) => e.level === "error") && (
                <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-coral align-middle" aria-label="есть ошибки" />
              )}
            </span>
          </button>
        ))}
        {lesson.checks.length > 0 && mobileView !== "lesson" && (
          <button
            type="button"
            onClick={handleCheck}
            disabled={runner.outcome.status === "running"}
            className="btn-primary mr-1 h-11 shrink-0 rounded-xl px-3 text-[13px] font-extrabold text-white disabled:opacity-60 sm:px-4 sm:text-[15px]"
          >
            {runner.outcome.status === "running" ? "Проверяю…" : "Проверить"}
          </button>
        )}
      </nav>

      {runner.frame}

      {guideOpen && runner.outcome.status === "done" && !runner.outcome.passed && (
        <FeedbackSheet
          open
          ok={false}
          title="Не совсем так"
          text={
            editorGuidingHint(
              editorFails,
              runner.outcome.results.filter((r) => !r.ok).map((r) => r.message),
              runner.outcome.results.find((r) => !r.ok)?.fix,
            ).text
          }
          analogous={
            editorGuidingHint(
              editorFails,
              runner.outcome.results.filter((r) => !r.ok).map((r) => r.message),
              runner.outcome.results.find((r) => !r.ok)?.fix,
            ).analogous
          }
          actionLabel="Ещё раз"
          aboveStudioNav
          passThrough
          onAction={() => setGuideDismissed(true)}
        />
      )}

      {showComplete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-title"
          className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 border-t border-[#b7e0c8] bg-[#e7f6ee] px-4 pt-4 pb-4 lg:inset-x-auto lg:right-4 lg:bottom-4 lg:w-[min(380px,calc(100vw-2rem))] lg:rounded-3xl lg:border"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 id="complete-title" className="text-[18px] font-extrabold">
              Урок пройден · +XP
            </h2>
            <button
              type="button"
              onClick={() => setCompleteDismissed(true)}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl text-xl"
              aria-label="Закрыть"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-[16px]">
            {lesson.quiz.length > 0 && !quizScore
              ? "Сначала можно проверить себя, потом идти дальше или вернуться к карте раздела."
              : "Можно идти дальше или вернуться к карте раздела."}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {lesson.quiz.length > 0 && !quizScore && (
              <button
                type="button"
                onClick={() => {
                  setCompleteDismissed(true);
                  setMobileView("lesson");
                  window.setTimeout(() => {
                    document.getElementById("lesson-quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 50);
                }}
                className="btn-primary pointer-events-auto flex min-h-[52px] items-center justify-center rounded-2xl text-[16px] font-extrabold text-white"
              >
                Проверь себя
              </button>
            )}
            {lessons[index + 1] && (
              <Link
                href={`/learn/${lessons[index + 1]!.slug}`}
                className={`${
                  lesson.quiz.length > 0 && !quizScore
                    ? "border border-line bg-surface font-bold"
                    : "btn-primary font-extrabold text-white"
                } pointer-events-auto flex min-h-[52px] items-center justify-center rounded-2xl text-[16px]`}
              >
                Следующий урок
              </Link>
            )}
            <Link
              href={`/obuchenie/#${lesson.course}`}
              className="pointer-events-auto flex min-h-[52px] items-center justify-center rounded-2xl border border-line bg-surface text-[16px] font-bold"
            >
              К карте раздела
            </Link>
          </div>
        </div>
      )}

      <ImagesDrawer open={imagesOpen} onClose={() => setImagesOpen(false)} />

      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        completed={completedSlugs}
        highlight={glossaryTerm}
      />
    </div>
    </GlossaryProvider>
  );
}
