import { CheckCircle, Sparkles, Star } from "lucide-react";
import type { VocabularyItem } from "../../data/vocabulary";

interface ListMobileCardsProps {
  items: VocabularyItem[];
  startOffset: number;
  starredSet: ReadonlySet<string>;
  masteredSet: ReadonlySet<string>;
  onToggleStar: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onLookupWord: (word: string) => void;
}

export function ListMobileCards({
  items,
  startOffset,
  starredSet,
  masteredSet,
  onToggleStar,
  onToggleMastered,
  onLookupWord,
}: ListMobileCardsProps) {
  return (
    <div className="md:hidden space-y-3" aria-label="Danh sách thẻ từ vựng">
      {items.map((item, index) => {
        const wordId = String(item.id);
        const isStarred = starredSet.has(wordId);
        const isMastered = masteredSet.has(wordId);

        return (
          <article
            key={item.id}
            className={`rounded-2xl border p-4 space-y-3 bg-white dark:bg-slate-900 transition-colors ${
              isMastered
                ? "border-indigo-300 dark:border-indigo-800 bg-indigo-50/30 dark:bg-indigo-950/20"
                : "border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    #{startOffset + index + 1}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white break-words">
                    {item.word}
                  </h3>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2">
                  {item.hanViet && <span className="font-semibold">{item.hanViet}</span>}
                  <span>• {item.type}</span>
                  <span>• {item.lesson === 35 ? "Đề 30 (Dora)" : `Bài ${item.lesson}`}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleStar(wordId)}
                aria-pressed={isStarred}
                aria-label={isStarred ? `Bỏ lưu ${item.word}` : `Lưu từ ${item.word}`}
                className={`h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  isStarred
                    ? "bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                }`}
              >
                <Star size={17} className={isStarred ? "fill-current" : ""} />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {item.meaning}
              </p>
              {item.example && (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.example}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onToggleMastered(wordId)}
                aria-pressed={isMastered}
                aria-label={
                  isMastered
                    ? `Bỏ đánh dấu đã thuộc ${item.word}`
                    : `Đánh dấu đã thuộc ${item.word}`
                }
                className={`flex-1 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isMastered
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                }`}
              >
                <CheckCircle size={15} aria-hidden="true" />
                <span>Đã thuộc</span>
              </button>

              <button
                type="button"
                onClick={() => onLookupWord(item.word)}
                aria-label={`Hỏi AI về ${item.word}`}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Hỏi AI</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
