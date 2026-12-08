import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Star,
  Volume2,
} from "lucide-react";
import { JlptGrammarItem } from "../../data/tongHopLoader";
import { useFlashcardDeck } from "../../hooks/useFlashcardDeck";
import { getJlptLevelBadgeClass } from "../../utils/levelBadge";

interface JlptGrammarFlashcardProps {
  items: readonly JlptGrammarItem[];
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
  onToggleStarred: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onSpeak: (text: string) => void;
}

export function JlptGrammarFlashcard({
  items,
  starredIds,
  learnedIds,
  onToggleStarred,
  onToggleLearned,
  onSpeak,
}: JlptGrammarFlashcardProps) {
  const { cardIndex, currentItem: card, isFlipped, flip, next, prev } = useFlashcardDeck(items);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {!card ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          Không có thẻ ngữ pháp nào phù hợp.
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
            <span>
              Mẫu {cardIndex + 1} / {items.length}
            </span>
            <span>
              {card.level} {card.lesson ? `• ${card.lesson}` : ""}
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={`Thẻ ngữ pháp ${card.pattern}. Nhấn Enter hoặc Space để lật thẻ.`}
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
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 min-h-[320px] flex flex-col justify-between cursor-pointer select-none hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${getJlptLevelBadgeClass(
                  card.level
                )}`}
              >
                {card.level} #{card.number}
              </span>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => onToggleStarred(card.id)}
                  aria-pressed={starredIds.has(card.id)}
                  aria-label={starredIds.has(card.id) ? `Bỏ lưu ${card.pattern}` : `Lưu ${card.pattern}`}
                  className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  <Star
                    size={16}
                    className={starredIds.has(card.id) ? "fill-indigo-500 text-indigo-600 dark:text-indigo-400" : ""}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLearned(card.id)}
                  aria-pressed={learnedIds.has(card.id)}
                  aria-label={learnedIds.has(card.id) ? `Bỏ đánh dấu thuộc ${card.pattern}` : `Đánh dấu thuộc ${card.pattern}`}
                  className={`p-2 rounded-xl cursor-pointer ${
                    learnedIds.has(card.id)
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <CheckCircle2 size={16} />
                </button>
              </div>
            </div>

            {!isFlipped ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-2xl sm:text-3xl font-black text-indigo-950 dark:text-white">
                  {card.pattern}
                </p>
                {card.structure && (
                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                    {card.structure}
                  </p>
                )}
                <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5 pt-4">
                  <RotateCw size={13} /> Chạm để xem nghĩa & ví dụ
                </p>
              </div>
            ) : (
              <div className="py-3 space-y-3">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <p className="text-lg font-black text-indigo-950 dark:text-white">
                    {card.pattern}
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                    {card.meaning}
                  </p>
                  {card.explanation && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {card.explanation}
                    </p>
                  )}
                </div>
                {card.examples.slice(0, 2).map((ex, i) => (
                  <div
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeak(ex.jp);
                    }}
                    className="bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3 py-2 text-xs space-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {ex.jp}
                      </span>
                      <Volume2 size={13} className="text-indigo-500 shrink-0 mt-0.5" />
                    </div>
                    {ex.vi && <p className="text-slate-500 dark:text-slate-400">→ {ex.vi}</p>}
                  </div>
                ))}
                {card.mistakes && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 rounded-xl px-3 py-2">
                    ⚠ {card.mistakes}
                  </p>
                )}
              </div>
            )}

            <div className="text-[11px] text-slate-400 text-center">
              {card.source || "Tổng hợp ngữ pháp N5–N4–N3"}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={prev}
              className="flex-1 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <ChevronLeft size={16} /> Mẫu trước
            </button>
            <button
              onClick={next}
              className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              Mẫu tiếp <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
