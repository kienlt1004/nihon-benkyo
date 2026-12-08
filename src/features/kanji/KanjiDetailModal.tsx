import { useEffect } from "react";
import { Check, Edit3, Volume2, X } from "lucide-react";
import { ModalWordFilter, UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiDetailModalProps {
  item: UnifiedKanjiItem;
  wordFilter: ModalWordFilter;
  onWordFilterChange: (filter: ModalWordFilter) => void;
  isMastered: boolean;
  onClose: () => void;
  onSpeak: (text: string) => void;
  onPracticeWriting: (char: string) => void;
  onToggleMastered: (id: string) => void;
}

export function KanjiDetailModal({
  item,
  wordFilter,
  onWordFilterChange,
  isMastered,
  onClose,
  onSpeak,
  onPracticeWriting,
  onToggleMastered,
}: KanjiDetailModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const words = item.words || [];
  const filteredWords = words.filter((w) => {
    if (wordFilter === "verb") return w.pos === "verb";
    if (wordFilter === "noun") return w.pos === "noun";
    if (wordFilter === "kun") return w.readingType === "kun";
    if (wordFilter === "on") return w.readingType === "on";
    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết Hán tự ${item.displayChar}`}
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl my-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            {item.subInfo}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết Hán tự"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="text-center py-1 space-y-2">
          <div className="text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white">
            {item.displayChar}
          </div>
          <div className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
            {item.hanViet}
          </div>

          {(item.onyomi && item.onyomi.length > 0) || (item.kunyomi && item.kunyomi.length > 0) ? (
            <div className="grid grid-cols-2 gap-2 text-left pt-1">
              <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 uppercase">
                    Âm On (音)
                  </span>
                  {item.onyomi && item.onyomi.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSpeak(item.onyomi![0])}
                      aria-label="Nghe âm On"
                      className="text-indigo-600 dark:text-indigo-300 p-0.5 cursor-pointer"
                    >
                      <Volume2 size={13} />
                    </button>
                  )}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.onyomi && item.onyomi.length > 0 ? item.onyomi.join("・") : "—"}
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Âm Kun (訓)
                  </span>
                  {item.kunyomi && item.kunyomi.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSpeak(item.kunyomi![0].replace("・", ""))}
                      aria-label="Nghe âm Kun"
                      className="text-indigo-600 dark:text-indigo-300 p-0.5 cursor-pointer"
                    >
                      <Volume2 size={13} />
                    </button>
                  )}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.kunyomi && item.kunyomi.length > 0 ? item.kunyomi.join("・") : "—"}
                </div>
              </div>
            </div>
          ) : item.reading ? (
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {item.reading}
            </div>
          ) : null}
        </div>

        <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <div>
            <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase text-[10px] block">
              Nghĩa tiếng Việt
            </span>
            <p className="text-slate-900 dark:text-white font-semibold text-sm mt-0.5">
              {item.meaning}
            </p>
          </div>

          {item.note && (
            <div>
              <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase text-[10px] block">
                Ghi chú &amp; Chiết tự
              </span>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5">{item.note}</p>
            </div>
          )}

          {words.length > 0 ? (
            <div className="space-y-2 pt-1 text-left">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold text-slate-600 dark:text-slate-300 uppercase text-[10px]">
                  Từ vựng ví dụ ({words.length})
                </span>
                <div className="flex items-center gap-1 flex-wrap text-[11px]">
                  {(
                    [
                      { id: "all", label: `Tất cả (${words.length})` },
                      {
                        id: "verb",
                        label: `Động từ (${words.filter((w) => w.pos === "verb").length})`,
                      },
                      {
                        id: "noun",
                        label: `Danh từ (${words.filter((w) => w.pos === "noun").length})`,
                      },
                      {
                        id: "kun",
                        label: `Kun (${words.filter((w) => w.readingType === "kun").length})`,
                      },
                      {
                        id: "on",
                        label: `On (${words.filter((w) => w.readingType === "on").length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onWordFilterChange(f.id)}
                      className={`px-2 py-1 rounded-md font-semibold cursor-pointer transition-colors tabular-nums ${
                        wordFilter === f.id
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {filteredWords.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 dark:text-white">{w.word}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          ({w.reading})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                        {w.meaning}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpeak(w.reading)}
                      aria-label={`Phát âm ${w.word}`}
                      className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 p-1.5 rounded-lg shrink-0 cursor-pointer"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : item.example ? (
            <div>
              <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase text-[10px] block">
                Ví dụ câu &amp; Từ ghép
              </span>
              <p className="text-slate-700 dark:text-slate-300 mt-0.5 font-medium">
                {item.example}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSpeak(item.displayChar)}
            className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 size={15} aria-hidden="true" />
            <span>Phát âm</span>
          </button>

          <button
            type="button"
            onClick={() => onPracticeWriting(item.displayChar)}
            className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-200 dark:border-indigo-800"
          >
            <Edit3 size={15} aria-hidden="true" />
            <span>Tập viết</span>
          </button>

          <button
            type="button"
            aria-pressed={isMastered}
            onClick={() => onToggleMastered(item.id)}
            className={`flex-1 min-h-[42px] py-2 px-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
              isMastered
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Check size={15} aria-hidden="true" />
            <span>{isMastered ? "Đã thuộc" : "Đã thuộc"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
