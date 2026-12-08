import { Check, ChevronLeft, ChevronRight, RotateCcw, Volume2 } from "lucide-react";
import { useFlashcardDeck } from "../../hooks/useFlashcardDeck";
import { UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiFlashcardViewProps {
  items: readonly UnifiedKanjiItem[];
  masteredIds: readonly string[];
  onToggleMastered: (id: string) => void;
  onSpeak: (text: string) => void;
}

export function KanjiFlashcardView({
  items,
  masteredIds,
  onToggleMastered,
  onSpeak,
}: KanjiFlashcardViewProps) {
  const { cardIndex, currentItem: activeItem, isFlipped, flip, next, prev } =
    useFlashcardDeck(items);

  if (!activeItem) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
        Không có mục nào khớp với bộ lọc hiện tại.
      </div>
    );
  }

  const isMastered = masteredIds.includes(activeItem.id);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span className="font-semibold tabular-nums">
          Thẻ {cardIndex + 1} / {items.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSpeak(activeItem.displayChar)}
            aria-label={`Nghe phát âm ${activeItem.displayChar}`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
          >
            <Volume2 size={16} />
          </button>
          <button
            type="button"
            aria-pressed={isMastered}
            onClick={() => onToggleMastered(activeItem.id)}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
              isMastered
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
            }`}
          >
            <Check size={14} aria-hidden="true" />
            <span>{isMastered ? "Đã thuộc" : "Đánh dấu thuộc"}</span>
          </button>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={`Thẻ Hán tự ${activeItem.displayChar}. Nhấn Enter hoặc Space để lật thẻ.`}
        onClick={flip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            flip();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            next();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            prev();
          }
        }}
        className="w-full min-h-[360px] bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer flex flex-col justify-between text-center select-none"
      >
        <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
          {activeItem.subInfo}
        </div>

        {!isFlipped ? (
          <div className="my-auto py-6 space-y-4">
            <div className="text-7xl sm:text-8xl font-bold text-slate-900 dark:text-white tracking-tight">
              {activeItem.displayChar}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Chạm hoặc nhấn Enter / Space để xem âm Hán Việt &amp; nghĩa
            </div>
          </div>
        ) : (
          <div className="my-auto py-4 space-y-4 text-left">
            <div className="text-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-3xl sm:text-4xl font-bold text-indigo-700 dark:text-indigo-300">
                {activeItem.hanViet}
              </div>
            </div>

            {(activeItem.onyomi && activeItem.onyomi.length > 0) ||
            (activeItem.kunyomi && activeItem.kunyomi.length > 0) ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 uppercase">
                      Âm On (音)
                    </span>
                    {activeItem.onyomi && activeItem.onyomi.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeak(activeItem.onyomi![0]);
                        }}
                        aria-label="Nghe âm On"
                        className="text-indigo-600 dark:text-indigo-300 p-1 rounded cursor-pointer"
                      >
                        <Volume2 size={13} />
                      </button>
                    )}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {activeItem.onyomi && activeItem.onyomi.length > 0
                      ? activeItem.onyomi.join("・")
                      : "—"}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">
                      Âm Kun (訓)
                    </span>
                    {activeItem.kunyomi && activeItem.kunyomi.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeak(activeItem.kunyomi![0].replace("・", ""));
                        }}
                        aria-label="Nghe âm Kun"
                        className="text-indigo-600 dark:text-indigo-300 p-1 rounded cursor-pointer"
                      >
                        <Volume2 size={13} />
                      </button>
                    )}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {activeItem.kunyomi && activeItem.kunyomi.length > 0
                      ? activeItem.kunyomi.join("・")
                      : "—"}
                  </div>
                </div>
              </div>
            ) : activeItem.reading ? (
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl text-center">
                <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                  {activeItem.reading}
                </span>
              </div>
            ) : null}

            <div className="space-y-2 text-sm">
              <div>
                <span className="font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase block">
                  Ý nghĩa
                </span>
                <p className="text-slate-900 dark:text-white font-semibold mt-0.5">
                  {activeItem.meaning}
                </p>
              </div>

              {activeItem.note && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  <strong>Ghi chú:</strong> {activeItem.note}
                </div>
              )}

              {activeItem.words && activeItem.words.length > 0 ? (
                <div className="space-y-1.5 pt-1 text-left">
                  <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase text-[11px] block">
                    Từ vựng ví dụ ({activeItem.words.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                    {activeItem.words.map((w, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                      >
                        <div className="min-w-0 pr-1">
                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {w.word}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              ({w.reading})
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                            {w.meaning}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSpeak(w.reading);
                          }}
                          aria-label={`Phát âm ${w.word}`}
                          className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 p-1.5 rounded-md shrink-0 cursor-pointer"
                        >
                          <Volume2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : activeItem.example ? (
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  <strong>Ví dụ:</strong> {activeItem.example}
                </div>
              ) : null}
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <RotateCcw size={13} aria-hidden="true" />
          <span>{isFlipped ? "Bấm để xem mặt trước" : "Bấm để xem đáp án"}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={prev}
          className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Thẻ trước</span>
        </button>
        <button
          type="button"
          onClick={next}
          className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Thẻ tiếp theo</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
