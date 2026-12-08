import {
  ArrowLeftRight,
  CheckCircle2,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { JlptVocabItem } from "../../data/tongHopLoader";
import { PaginationBar } from "../../components/ui/PaginationBar";
import { getJlptLevelBadgeClass } from "../../utils/levelBadge";

interface JlptVocabListProps {
  totalFilteredCount: number;
  page: number;
  totalPages: number;
  pageItems: JlptVocabItem[];
  onPrevPage: (scrollTop?: boolean) => void;
  onNextPage: (scrollTop?: boolean) => void;
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
  expandedExamples: ReadonlySet<string>;
  onToggleStarred: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onToggleExpandExample: (id: string) => void;
  onSpeak: (text: string) => void;
  onLookupWord?: (word: string) => void;
}

export function JlptVocabList({
  totalFilteredCount,
  page,
  totalPages,
  pageItems,
  onPrevPage,
  onNextPage,
  starredIds,
  learnedIds,
  expandedExamples,
  onToggleStarred,
  onToggleLearned,
  onToggleExpandExample,
  onSpeak,
  onLookupWord,
}: JlptVocabListProps) {
  return (
    <div className="space-y-3">
      {/* Top Pagination Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Tìm thấy{" "}
          <strong className="text-slate-800 dark:text-slate-200">
            {totalFilteredCount.toLocaleString("vi-VN")}
          </strong>{" "}
          từ vựng
          {totalFilteredCount > 0 && ` • Trang ${page}/${totalPages}`}
        </span>

        <PaginationBar
          page={page}
          totalPages={totalPages}
          onPrev={() => onPrevPage(false)}
          onNext={() => onNextPage(false)}
        />
      </div>

      {pageItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Không có từ vựng nào khớp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {pageItems.map((item) => {
            const isStarred = starredIds.has(item.id);
            const isLearned = learnedIds.has(item.id);
            const isExpanded = expandedExamples.has(item.id);
            const examples = item.examples || [];
            const visibleExamples = isExpanded ? examples : examples.slice(0, 1);

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 shadow-xs transition-all flex flex-col justify-between gap-2.5 ${
                  isLearned
                    ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10"
                    : "border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800"
                }`}
              >
                <div className="space-y-2">
                  {/* Header: Word + Reading + Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="text-lg font-extrabold text-indigo-950 dark:text-indigo-200 break-words">
                          {item.word}
                        </span>
                        <button
                          onClick={() => onSpeak(item.reading || item.word)}
                          className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
                          title="Phát âm tiếng Nhật"
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      {item.reading && item.reading !== item.word && (
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                          {item.reading}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onToggleStarred(item.id)}
                        className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-300 dark:text-slate-600 hover:text-amber-500 transition-colors cursor-pointer"
                        title={isStarred ? "Bỏ đánh dấu sao" : "Lưu từ trọng tâm"}
                      >
                        <Star
                          size={16}
                          className={isStarred ? "fill-amber-400 text-amber-500" : ""}
                        />
                      </button>
                      <button
                        onClick={() => onToggleLearned(item.id)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isLearned
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-300 dark:text-slate-600 hover:text-emerald-600"
                        }`}
                        title={isLearned ? "Đã thuộc" : "Đánh dấu đã thuộc"}
                      >
                        <CheckCircle2 size={16} />
                      </button>
                      {onLookupWord && (
                        <button
                          onClick={() => onLookupWord(item.word)}
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
                          title="Tra cứu AI chi tiết"
                        >
                          <Sparkles size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getJlptLevelBadgeClass(
                        item.level
                      )}`}
                    >
                      {item.level}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>
                    {item.souMatome && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70">
                        Sou Matome • T{item.souMatome.week} N{item.souMatome.day} ({item.souMatome.topic})
                      </span>
                    )}
                    {item.verbGroup && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                        {item.verbGroup}
                      </span>
                    )}
                    {item.transitivity && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                        {item.transitivity}
                      </span>
                    )}
                  </div>

                  {/* Meaning */}
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                    {item.meaning}
                  </p>

                  {/* Transitivity Pair */}
                  {item.pair && (
                    <div className="flex items-start gap-1.5 text-[11px] bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/60 dark:border-amber-900/50 rounded-xl px-2.5 py-1.5 text-amber-900 dark:text-amber-200">
                      <ArrowLeftRight size={13} className="shrink-0 mt-0.5 text-amber-600" />
                      <span>{item.pair}</span>
                    </div>
                  )}

                  {/* Examples */}
                  {visibleExamples.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {visibleExamples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs space-y-0.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                              {ex.jp}
                            </span>
                            <button
                              onClick={() => onSpeak(ex.jp)}
                              className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 mt-0.5 cursor-pointer"
                              title="Nghe câu ví dụ"
                            >
                              <Volume2 size={13} />
                            </button>
                          </div>
                          {ex.vi && (
                            <p className="text-slate-500 dark:text-slate-400">→ {ex.vi}</p>
                          )}
                        </div>
                      ))}
                      {examples.length > 1 && (
                        <button
                          onClick={() => onToggleExpandExample(item.id)}
                          className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          {isExpanded ? "Thu gọn ví dụ" : `Xem thêm ${examples.length - 1} ví dụ...`}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Source Footer */}
                {item.source && (
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 line-clamp-1">
                    Nguồn: {item.source}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      <PaginationBar
        page={page}
        totalPages={totalPages}
        onPrev={() => onPrevPage(true)}
        onNext={() => onNextPage(true)}
        prevLabel="Trang trước"
        nextLabel="Trang sau"
        centered
      />
    </div>
  );
}
