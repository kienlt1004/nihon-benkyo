import React from "react";
import { Check, Zap } from "lucide-react";
import { PaginationBar } from "../../components/ui/PaginationBar";
import { UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiGridViewProps {
  totalFilteredCount: number;
  page: number;
  totalPages: number;
  pagedList: UnifiedKanjiItem[];
  masteredIds: readonly string[];
  learningIds: readonly string[];
  onPrevPage: (scrollTop?: boolean) => void;
  onNextPage: (scrollTop?: boolean) => void;
  onSelectItem: (item: UnifiedKanjiItem) => void;
  onToggleLearning: (id: string, e: React.MouseEvent) => void;
  onToggleMastered: (id: string, e: React.MouseEvent) => void;
}

export function KanjiGridView({
  totalFilteredCount,
  page,
  totalPages,
  pagedList,
  masteredIds,
  learningIds,
  onPrevPage,
  onNextPage,
  onSelectItem,
  onToggleLearning,
  onToggleMastered,
}: KanjiGridViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 px-1">
        <span className="tabular-nums">
          Tìm thấy <strong className="text-slate-900 dark:text-white">{totalFilteredCount}</strong> mục
          {totalPages > 1 && ` (Trang ${page} / ${totalPages})`}
        </span>

        <PaginationBar
          page={page}
          totalPages={totalPages}
          onPrev={() => onPrevPage(false)}
          onNext={() => onNextPage(false)}
        />
      </div>

      {pagedList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 py-14 px-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Không có chữ Hán nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {pagedList.map((item) => {
            const isMastered = masteredIds.includes(item.id);
            const isLearning = learningIds.includes(item.id);

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={`${item.displayChar} — ${item.hanViet}: ${item.meaning}`}
                onClick={() => onSelectItem(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectItem(item);
                  }
                }}
                className={`p-3.5 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between group ${
                  isMastered
                    ? "bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700"
                    : isLearning
                    ? "bg-slate-50 dark:bg-slate-800/70 border-indigo-200 dark:border-indigo-800"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  <span className="truncate max-w-[110px]">{item.subInfo}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => onToggleLearning(item.id, e)}
                      aria-pressed={isLearning}
                      aria-label={`Đánh dấu đang học ${item.displayChar}`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isLearning
                          ? "text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/60"
                          : "text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                      }`}
                    >
                      <Zap size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => onToggleMastered(item.id, e)}
                      aria-pressed={isMastered}
                      aria-label={`Đánh dấu đã thuộc ${item.displayChar}`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isMastered
                          ? "text-white bg-indigo-600"
                          : "text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                      }`}
                    >
                      <Check size={12} />
                    </button>
                  </div>
                </div>

                <div className="text-center py-2">
                  <div className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {item.displayChar}
                  </div>

                  {(item.onyomi && item.onyomi.length > 0) ||
                  (item.kunyomi && item.kunyomi.length > 0) ? (
                    <div className="mt-2 space-y-1 text-left bg-slate-50 dark:bg-slate-800/80 p-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                      {item.onyomi && item.onyomi.length > 0 && (
                        <div className="text-[11px] text-slate-800 dark:text-slate-200 font-semibold truncate">
                          <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 mr-1">
                            ON
                          </span>
                          {item.onyomi.join("・")}
                        </div>
                      )}
                      {item.kunyomi && item.kunyomi.length > 0 && (
                        <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium truncate">
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 mr-1">
                            KUN
                          </span>
                          {item.kunyomi.join("・")}
                        </div>
                      )}
                    </div>
                  ) : item.reading ? (
                    <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mt-1.5 truncate">
                      {item.reading}
                    </div>
                  ) : null}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-2 mt-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.hanViet}
                    </span>
                    {item.words && item.words.length > 0 && (
                      <span className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 shrink-0 tabular-nums">
                        {item.words.length} từ
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5"
                    title={item.meaning}
                  >
                    {item.meaning}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        onPrev={() => onPrevPage(false)}
        onNext={() => onNextPage(false)}
        prevLabel="Trang trước"
        nextLabel="Trang sau"
        centered
      />
    </div>
  );
}
