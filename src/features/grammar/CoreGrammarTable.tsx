import { ArrowRight, BookOpen, Lightbulb, Sparkles } from "lucide-react";
import { GrammarItem } from "../../data/grammar";

interface CoreGrammarTableProps {
  subTab: "all" | "de30";
  items: GrammarItem[];
  searchQuery: string;
  onClearSearch: () => void;
  onOpenCompare: () => void;
  onLookupGrammar: (structure: string) => void;
}

export function CoreGrammarTable({
  subTab,
  items,
  searchQuery,
  onClearSearch,
  onOpenCompare,
  onLookupGrammar,
}: CoreGrammarTableProps) {
  return (
    <div className="space-y-4">
      {subTab === "de30" ? (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-emerald-950 dark:text-emerald-200 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-200/70 dark:bg-emerald-900/60 rounded-xl text-emerald-800 dark:text-emerald-300">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="font-extrabold text-sm text-emerald-950 dark:text-emerald-100">
                Ngữ pháp xuất hiện trong Đề 30 - Từ Vựng N4 (Dora Nihongo)
              </p>
              <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90 mt-0.5">
                Tổng hợp 14 cấu trúc ngữ pháp then chốt được trích xuất trực tiếp từ 20 câu đề thi
                kèm công thức và bài tập ví dụ.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-200/60 dark:bg-amber-900/60 rounded-xl text-amber-800 dark:text-amber-300">
              <Lightbulb size={20} />
            </div>
            <div>
              <p className="font-bold text-sm">
                Chuyên đề dễ nhầm: から vs たら vs てから vs たから
              </p>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/90">
                Xem bảng phân biệt nhanh, so sánh 4 câu thực tế và mẹo phản xạ tức thì khi làm bài.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenCompare}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap self-end sm:self-center shadow-xs cursor-pointer"
          >
            <span>Xem ngay</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Grammar list table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          {items.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 w-10 text-center">STT</th>
                  <th className="py-3 px-4 min-w-[170px]">Cấu trúc & Công thức</th>
                  <th className="py-3 px-4 min-w-[180px]">Ý nghĩa</th>
                  <th className="py-3 px-4 min-w-[260px]">Ví dụ minh họa</th>
                  <th className="py-3 px-4 min-w-[200px]">Lưu ý & Mẹo</th>
                  <th className="py-3 px-3 w-28 text-center">AI Sensei</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors align-top text-xs"
                  >
                    <td className="py-4 px-3 text-center text-slate-400 dark:text-slate-500 font-medium">
                      {index + 1}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-extrabold text-sm text-indigo-950 dark:text-indigo-200 leading-snug flex items-center flex-wrap gap-1.5">
                        <span>{item.structure}</span>
                        {item.id >= 31 && item.id <= 44 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            Đề 30 N4
                          </span>
                        )}
                      </div>
                      {item.formula && (
                        <div className="mt-1.5 inline-block text-[11px] font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/50">
                          {item.formula}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {item.meaning}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-750 font-sans">
                        {item.example}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">
                      {item.notes}
                    </td>
                    <td className="py-4 px-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => onLookupGrammar(item.structure)}
                        title="Tra cứu ví dụ thực tế và giải thích chi tiết với Google Search Grounding"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:text-indigo-900 dark:hover:text-indigo-100 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
                      >
                        <Sparkles size={12} className="text-amber-500" />
                        <span>Hỏi AI</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center">
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">
                Không tìm thấy ngữ pháp nào phù hợp với "{searchQuery}"
              </p>
              <button
                onClick={onClearSearch}
                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 text-xs font-semibold cursor-pointer"
              >
                Xóa tìm kiếm
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
