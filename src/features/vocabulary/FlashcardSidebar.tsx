import { BookOpen, CheckCircle, Star } from "lucide-react";
import type { VocabularyItem } from "../../data/vocabulary";

interface FlashcardSidebarProps {
  data: VocabularyItem[];
  safeIndex: number;
  currentMasteredCount: number;
  progressPercent: number;
  starredWordIds: readonly string[];
  masteredWordIds: readonly string[];
  onSelectCard: (index: number) => void;
}

export function FlashcardSidebar({
  data,
  safeIndex,
  currentMasteredCount,
  progressPercent,
  starredWordIds,
  masteredWordIds,
  onSelectCard,
}: FlashcardSidebarProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col h-[500px]">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
          <BookOpen size={16} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
          <span>Từ vựng trong bài</span>
        </div>
        <span className="text-xs text-slate-600 dark:text-slate-400 font-medium tabular-nums">
          {data.length} từ
        </span>
      </div>

      <div className="py-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex justify-between text-xs mb-1.5 font-medium">
          <span className="text-slate-600 dark:text-slate-400">Đã thuộc</span>
          <span className="text-indigo-700 dark:text-indigo-400 font-semibold tabular-nums">
            {currentMasteredCount}/{data.length} ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 dark:bg-indigo-400 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 py-2 space-y-1">
        {data.map((item, idx) => {
          const isSelected = idx === safeIndex;
          const idStr = String(item.id);
          const itemStarred = starredWordIds.includes(idStr);
          const itemMastered = masteredWordIds.includes(idStr);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCard(idx)}
              className={`w-full min-h-[40px] px-2.5 py-2 rounded-xl text-left transition-colors flex items-center justify-between text-xs cursor-pointer ${
                isSelected
                  ? "bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200 font-semibold"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] w-6 text-right tabular-nums shrink-0">
                  {idx + 1}.
                </span>
                <span className="font-semibold truncate">{item.word}</span>
                <span className="text-slate-500 dark:text-slate-400 font-normal truncate hidden sm:inline">
                  — {item.meaning}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                {itemStarred && (
                  <Star
                    size={12}
                    aria-label="Đã lưu"
                    className="fill-indigo-500 text-indigo-500 dark:text-indigo-400"
                  />
                )}
                {itemMastered && (
                  <CheckCircle
                    size={13}
                    aria-label="Đã thuộc"
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
