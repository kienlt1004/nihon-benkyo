import { SearchInput } from "../../components/ui/SearchInput";
import { DatasetTab, KanjiStatusFilter, UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiFilterBarProps {
  datasetTab: DatasetTab;
  rawUnifiedItems: UnifiedKanjiItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: KanjiStatusFilter;
  onStatusFilterChange: (value: KanjiStatusFilter) => void;
  learningIds: readonly string[];
  masteredIds: readonly string[];
  selectedCol100: number | "all";
  onSelectCol100: (col: number | "all") => void;
  selectedRow402: number | "all";
  onSelectRow402: (row: number | "all") => void;
  selectedTrang1200: number | "all";
  onSelectTrang1200: (trang: number | "all") => void;
  filterRadicalsOnly: boolean;
  onToggleRadicalsOnly: () => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
}

const VOCAB_N3_TOPICS = [
  { label: "1日目 Nhà cửa", query: "1日目" },
  { label: "2-3日目 Nấu ăn", query: "2-3日目" },
  { label: "4日目 Dọn dẹp", query: "4日目" },
  { label: "5日目 Giặt giũ", query: "5日目" },
  { label: "6日 Nuôi con", query: "6日" },
  { label: "Bài 1 りんご", query: "Bài 1" },
];

export function KanjiFilterBar(props: KanjiFilterBarProps) {
  const {
    datasetTab,
    rawUnifiedItems,
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusFilterChange,
    learningIds,
    masteredIds,
    selectedCol100,
    onSelectCol100,
    selectedRow402,
    onSelectRow402,
    selectedTrang1200,
    onSelectTrang1200,
    filterRadicalsOnly,
    onToggleRadicalsOnly,
    selectedTopic,
    onSelectTopic,
  } = props;

  const learningCount = rawUnifiedItems.filter((i) => learningIds.includes(i.id)).length;
  const masteredCount = rawUnifiedItems.filter((i) => masteredIds.includes(i.id)).length;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Tìm theo chữ Hán, Hiragana, Hán Việt hoặc nghĩa..."
          ariaLabel="Tìm kiếm Hán tự"
          className="flex-1"
        />

        <div
          role="group"
          aria-label="Lọc trạng thái Hán tự"
          className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0"
        >
          <button
            type="button"
            aria-pressed={statusFilter === "all"}
            onClick={() => onStatusFilterChange("all")}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer tabular-nums ${
              statusFilter === "all"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Tất cả ({rawUnifiedItems.length})
          </button>
          <button
            type="button"
            aria-pressed={statusFilter === "learning"}
            onClick={() => onStatusFilterChange("learning")}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer tabular-nums ${
              statusFilter === "learning"
                ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Đang học ({learningCount})
          </button>
          <button
            type="button"
            aria-pressed={statusFilter === "mastered"}
            onClick={() => onStatusFilterChange("mastered")}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer tabular-nums ${
              statusFilter === "mastered"
                ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Đã thuộc ({masteredCount})
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs text-slate-600 dark:text-slate-400">
        <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0">Bộ lọc:</span>

        {datasetTab === "100_kanji" && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSelectCol100("all")}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                selectedCol100 === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Tất cả cột
            </button>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onSelectCol100(c)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer tabular-nums ${
                  selectedCol100 === c
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Cột {c}
              </button>
            ))}
          </div>
        )}

        {datasetTab === "kanji_402" && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSelectRow402("all")}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                selectedRow402 === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Tất cả 41 hàng
            </button>
            {[1, 5, 10, 15, 20, 25, 30, 35, 40].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onSelectRow402(r)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer tabular-nums ${
                  selectedRow402 === r
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Hàng {r}
              </button>
            ))}
          </div>
        )}

        {datasetTab === "hantu_1200" && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-pressed={filterRadicalsOnly}
              onClick={onToggleRadicalsOnly}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                filterRadicalsOnly
                  ? "bg-indigo-600 text-white"
                  : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900"
              }`}
            >
              57 Bộ thủ
            </button>
            <button
              type="button"
              onClick={() => onSelectTrang1200("all")}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                selectedTrang1200 === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Tất cả 16 trang
            </button>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onSelectTrang1200(p)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer tabular-nums ${
                  selectedTrang1200 === p
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Trang {p}
              </button>
            ))}
          </div>
        )}

        {datasetTab === "vocab_n3" && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTopic("all")}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                selectedTopic === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Tất cả (293 từ)
            </button>
            {VOCAB_N3_TOPICS.map((t) => (
              <button
                key={t.query}
                type="button"
                onClick={() => onSelectTopic(t.query)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  selectedTopic === t.query
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
