import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Lightbulb,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { JlptGrammarItem } from "../../data/tongHopLoader";
import { PaginationBar } from "../../components/ui/PaginationBar";
import { getJlptLevelBadgeClass } from "../../utils/levelBadge";

interface JlptGrammarListProps {
  totalCount: number;
  page: number;
  totalPages: number;
  pageItems: JlptGrammarItem[];
  onPrevPage: (scrollTop?: boolean) => void;
  onNextPage: (scrollTop?: boolean) => void;
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
  expandedDetailIds: ReadonlySet<string>;
  onToggleStarred: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onToggleExpandDetail: (id: string) => void;
  onSpeak: (text: string) => void;
  onLookupGrammar: (query: string) => void;
}

export function JlptGrammarList({
  totalCount,
  page,
  totalPages,
  pageItems,
  onPrevPage,
  onNextPage,
  starredIds,
  learnedIds,
  expandedDetailIds,
  onToggleStarred,
  onToggleLearned,
  onToggleExpandDetail,
  onSpeak,
  onLookupGrammar,
}: JlptGrammarListProps) {
  return (
    <div className="space-y-3">
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Trang {page}/{totalPages} ({totalCount} điểm ngữ pháp)
          </span>
          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPrev={() => onPrevPage(false)}
            onNext={() => onNextPage(false)}
          />
        </div>
      )}

      {pageItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Không tìm thấy điểm ngữ pháp phù hợp.
        </div>
      ) : (
        <div className="space-y-3">
          {pageItems.map((item) => {
            const isStarred = starredIds.has(item.id);
            const isLearned = learnedIds.has(item.id);
            const isDetailOpen = expandedDetailIds.has(item.id);
            const hasExtraDetails = Boolean(
              item.usage || item.mistakes || item.notes || item.comparison || item.mnemonic
            );

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 transition-all ${
                  isLearned
                    ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/15 dark:bg-emerald-950/10"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                {/* Top Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getJlptLevelBadgeClass(
                          item.level
                        )}`}
                      >
                        {item.level} #{item.number}
                      </span>
                      {item.lesson && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {item.lesson}
                        </span>
                      )}
                      {item.aiDraftFields && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60"
                          title={`Phần nháp AI chưa duyệt: ${item.aiDraftFields}`}
                        >
                          Nháp AI: {item.aiDraftFields}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-indigo-950 dark:text-indigo-200">
                      {item.pattern}
                    </h3>
                    {item.structure && (
                      <div className="inline-block text-xs font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                        {item.structure}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 self-start shrink-0">
                    <button
                      onClick={() => onToggleStarred(item.id)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-300 dark:text-slate-600 hover:text-amber-500 cursor-pointer"
                      title="Lưu điểm ngữ pháp"
                    >
                      <Star
                        size={16}
                        className={isStarred ? "fill-amber-400 text-amber-500" : ""}
                      />
                    </button>
                    <button
                      onClick={() => onToggleLearned(item.id)}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        isLearned
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                          : "text-slate-300 dark:text-slate-600 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                      title="Đánh dấu đã thuộc"
                    >
                      <CheckCircle2 size={16} />
                    </button>
                    <button
                      onClick={() =>
                        onLookupGrammar(`Giải thích ngữ pháp ${item.level}: ${item.pattern}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                    >
                      <Sparkles size={12} className="text-amber-500" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>

                {/* Meaning & Explanation */}
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.meaning}
                  </p>
                  {item.explanation && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {item.explanation}
                    </p>
                  )}
                </div>

                {/* Examples */}
                {item.examples.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {item.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs space-y-0.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                            {idx + 1}. {ex.jp}
                          </span>
                          <button
                            onClick={() => onSpeak(ex.jp)}
                            className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 mt-0.5 cursor-pointer"
                            title="Phát âm câu ví dụ"
                          >
                            <Volume2 size={13} />
                          </button>
                        </div>
                        {ex.vi && <p className="text-slate-500 dark:text-slate-400">→ {ex.vi}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Expandable Detailed Guidance */}
                {hasExtraDetails && (
                  <div className="pt-1">
                    <button
                      onClick={() => onToggleExpandDetail(item.id)}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {isDetailOpen ? (
                        <>
                          <ChevronUp size={14} /> Ẩn chi tiết (cách dùng, lỗi sai, so sánh, mẹo nhớ)
                        </>
                      ) : (
                        <>
                          <ChevronDown size={14} /> Xem chi tiết (cách dùng, lỗi hay sai, so sánh, mẹo nhớ)
                        </>
                      )}
                    </button>

                    {isDetailOpen && (
                      <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                        {item.usage && (
                          <div className="bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-900/50 rounded-xl p-3 space-y-1">
                            <p className="font-bold text-sky-900 dark:text-sky-300">Cách dùng</p>
                            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {item.usage}
                            </p>
                          </div>
                        )}
                        {item.mistakes && (
                          <div className="bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/50 rounded-xl p-3 space-y-1">
                            <p className="font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1">
                              <AlertTriangle size={13} /> Lỗi hay sai
                            </p>
                            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {item.mistakes}
                            </p>
                          </div>
                        )}
                        {item.comparison && (
                          <div className="bg-purple-50/70 dark:bg-purple-950/25 border border-purple-200/70 dark:border-purple-900/50 rounded-xl p-3 space-y-1">
                            <p className="font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1">
                              <GitCompare size={13} /> So sánh mẫu gần nghĩa
                            </p>
                            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {item.comparison}
                            </p>
                          </div>
                        )}
                        {item.notes && (
                          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl p-3 space-y-1">
                            <p className="font-bold text-slate-800 dark:text-slate-200">
                              Lưu ý khi dùng
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {item.notes}
                            </p>
                          </div>
                        )}
                        {item.mnemonic && (
                          <div className="md:col-span-2 bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 rounded-xl p-3 space-y-1">
                            <p className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                              <Lightbulb size={13} /> Mẹo nhớ
                            </p>
                            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                              {item.mnemonic}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {item.source && (
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                    Nguồn: {item.source}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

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
