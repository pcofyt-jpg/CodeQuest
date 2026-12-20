"use client";

type Analogous = { title: string; code: string; note: string };

type Props = {
  open: boolean;
  ok: boolean;
  title: string;
  text: string;
  analogous?: Analogous;
  actionLabel: string;
  onAction: () => void;
  /** Над нижней панелью студии, чтобы вкладки оставались нажимаемыми. */
  aboveStudioNav?: boolean;
  /** Подсказка видна, но не перехватывает набор кода. */
  passThrough?: boolean;
};

/** Спокойная нижняя шторка: мята при успехе, тёплый янтарь при ошибке. Без красной тревоги. */
export function FeedbackSheet({ open, ok, title, text, analogous, actionLabel, onAction, aboveStudioNav, passThrough }: Props) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal={aboveStudioNav ? undefined : true}
      aria-labelledby="feedback-title"
      className={`fixed z-50 border-t px-4 pt-4 shadow-[0_-8px_24px_rgba(46,30,20,0.12)] ${passThrough ? "pointer-events-none" : ""} ${
        aboveStudioNav
          ? "inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] pb-4 lg:inset-x-auto lg:right-4 lg:bottom-4 lg:w-[min(380px,calc(100vw-2rem))] lg:rounded-3xl lg:border lg:pb-4"
          : "inset-x-0 bottom-0 pb-[calc(1rem+env(safe-area-inset-bottom))]"
      } ${
        ok ? "border-[#b7e0c8] bg-[#e7f6ee]" : "border-[#f0d2a4] bg-[#fff1d6]"
      }`}
    >
      <h2 id="feedback-title" className="text-[18px] font-extrabold text-ink">
        {title}
      </h2>
      <p className="mt-2 text-[16px] leading-relaxed text-ink">{text}</p>
      {analogous && (
        <div className="mt-3 rounded-2xl border border-line bg-surface px-3 py-3">
          <p className="text-sm font-bold text-ink">{analogous.title}</p>
          <pre className="mt-2 overflow-x-hidden whitespace-pre-wrap rounded-xl bg-[#1b1714] px-3 py-2 font-mono text-[16px] leading-relaxed text-[#f6efe6]">
            {analogous.code}
          </pre>
          <p className="mt-2 text-[15px] leading-relaxed text-ink">{analogous.note}</p>
        </div>
      )}
      <button
        type="button"
        onClick={onAction}
        className={`btn-primary mt-4 flex min-h-[52px] w-full items-center justify-center rounded-2xl text-[16px] font-extrabold text-white ${passThrough ? "pointer-events-auto" : ""}`}
      >
        {actionLabel}
      </button>
    </div>
  );
}
