import { CheckCircle, Sparkles, Star } from "lucide-react";
import type { VocabularyItem } from "../../data/vocabulary";

interface ListDesktopTableProps {
  items: VocabularyItem[];
  startOffset: number;
  starredSet: ReadonlySet<string>;
  masteredSet: ReadonlySet<string>;
  onToggleStar: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onLookupWord: (word: string) => void;
}

export function ListDesktopTable({
  items,
  startOffset,
  starredSet,
  masteredSet,
  onToggleStar,
  onToggleMastered,
  onLookupWord,
}: ListDesktopTableProps) {
  return (
    <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-16 z-10 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <tr className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <th scope="col" className="py-3.5 px-3 w-12 text-center rounded-tl-2xl">
              STT
            </th>
            <th scope="col" className="py-3.5 px-3 min-w-[140px]">
              Từ vựng
            </th>
            <th scope="col" className="py-3.5 px-3 whitespace-nowrap">
              Hán Việt
            </th>
            <th scope="col" className="py-3.5 px-3 w-24">
              Loại
            </th>
            <th scope="col" className="py-3.5 px-4 min-w-[200px]">
              Ví dụ
            </th>
            <th scope="col" className="py-3.5 px-4 min-w-[160px]">
              Ý nghĩa
            </th>
            <th scope="col" className="py-3.5 px-3 w-52 text-right rounded-tr-2xl">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item, index) => {
            const wordId = String(item.id);
            const isStarred = starredSet.has(wordId);
            const isMastered = masteredSet.has(wordId);

            return (
              <tr
                key={item.id}
                className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                  isMastered ? "bg-indigo-50/40 dark:bg-indigo-950/20" : ""
                }`}
              >
                <td className="py-3.5 px-3 text-center text-slate-500 dark:text-slate-400 text-xs font-medium tabular-nums">
                  {startOffset + index + 1}
                </td>
                <td className="py-3.5 px-3 font-bold text-base text-slate-900 dark:text-white">
                  <div>{item.word}</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.lesson === 35 ? "Đề 30 (Dora)" : `Bài ${item.lesson}`}
                  </div>
                </td>
                <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {item.hanViet || "—"}
                </td>
                <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {item.type}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.example}
                </td>
                <td className="py-3.5 px-4 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.meaning}
                </td>
                <td className="py-3.5 px-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleStar(wordId)}
                      aria-pressed={isStarred}
                      aria-label={isStarred ? `Bỏ lưu ${item.word}` : `Lưu từ ${item.word}`}
                      className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        isStarred
                          ? "bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Star size={15} className={isStarred ? "fill-current" : ""} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMastered(wordId)}
                      aria-pressed={isMastered}
                      aria-label={
                        isMastered
                          ? `Bỏ đánh dấu đã thuộc ${item.word}`
                          : `Đánh dấu đã thuộc ${item.word}`
                      }
                      className={`h-9 px-2.5 inline-flex items-center gap-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        isMastered
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <CheckCircle size={14} aria-hidden="true" />
                      <span>Đã thuộc</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onLookupWord(item.word)}
                      aria-label={`Hỏi AI về ${item.word}`}
                      className="h-9 px-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles size={13} aria-hidden="true" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
