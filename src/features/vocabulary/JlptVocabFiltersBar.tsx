import { BookOpen, CheckSquare, Filter, Layers, List } from "lucide-react";
import { SearchInput } from "../../components/ui/SearchInput";
import { SouMatomeFilterStrip } from "./SouMatomeFilterStrip";
import {
  DatasetScope,
  VOCAB_CATEGORIES,
  VerbFilter,
  VocabStatusFilter,
} from "./vocabFilters";

interface JlptVocabFiltersBarProps {
  scopeCounts: { all: number; N5: number; N4: number; N3: number; soumatome: number };
  selectedScope: DatasetScope;
  onSelectScope: (scope: DatasetScope) => void;
  subMode: "list" | "flashcard" | "quiz";
  onChangeSubMode: (mode: "list" | "flashcard" | "quiz") => void;
  learnedCount: number;
  starredCount: number;
  selectedWeek: number | "all";
  onSelectWeek: (week: number | "all") => void;
  selectedDay: number | "all";
  onSelectDay: (day: number | "all") => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  souMatomeDays: [number, string][];
  souMatomeTopics: string[];
  isSouMatomeCustomized: boolean;
  onOpenImportModal: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: VocabStatusFilter;
  onStatusFilterChange: (val: VocabStatusFilter) => void;
  verbFilter: VerbFilter;
  onVerbFilterChange: (val: VerbFilter) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  categoryCounts: Record<string, number>;
  onResetFilters: () => void;
}

export function JlptVocabFiltersBar(props: JlptVocabFiltersBarProps) {
  const {
    scopeCounts,
    selectedScope,
    onSelectScope,
    subMode,
    onChangeSubMode,
    learnedCount,
    starredCount,
    selectedWeek,
    onSelectWeek,
    selectedDay,
    onSelectDay,
    selectedTopic,
    onSelectTopic,
    souMatomeDays,
    souMatomeTopics,
    isSouMatomeCustomized,
    onOpenImportModal,
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusFilterChange,
    verbFilter,
    onVerbFilterChange,
    selectedCategory,
    onSelectCategory,
    categoryCounts,
    onResetFilters,
  } = props;

  const hasActiveFilter =
    selectedScope !== "all" ||
    selectedCategory !== "all" ||
    verbFilter !== "all" ||
    statusFilter !== "all" ||
    Boolean(searchQuery);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 sm:p-4 shadow-sm space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Phạm vi từ vựng">
          {(
            [
              { id: "all", label: "Tất cả", count: scopeCounts.all },
              { id: "N5", label: "JLPT N5", count: scopeCounts.N5 },
              { id: "N4", label: "JLPT N4", count: scopeCounts.N4 },
              { id: "N3", label: "JLPT N3", count: scopeCounts.N3 },
              {
                id: "soumatome",
                label: "Sou Matome N3",
                count: scopeCounts.soumatome,
                isSouMatome: true,
              },
            ] as const
          ).map((tab) => {
            const active = selectedScope === tab.id;
            const isSm = "isSouMatome" in tab && tab.isSouMatome;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectScope(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border tabular-nums ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {isSm && <BookOpen size={13} aria-hidden="true" />}
                <span>{tab.label}</span>
                <span className={active ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}>
                  ({tab.count.toLocaleString("vi-VN")})
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub-mode Switcher + Progress */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(
              [
                { id: "list", label: "Danh sách", icon: List },
                { id: "flashcard", label: "Flashcards", icon: Layers },
                { id: "quiz", label: "Quiz", icon: CheckSquare },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={subMode === btn.id}
                  onClick={() => onChangeSubMode(btn.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    subMode === btn.id
                      ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 tabular-nums">
            <span>
              Thuộc: <strong className="text-indigo-700 dark:text-indigo-300">{learnedCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Lưu: <strong className="text-indigo-700 dark:text-indigo-300">{starredCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {selectedScope === "soumatome" && (
        <SouMatomeFilterStrip
          selectedWeek={selectedWeek}
          onSelectWeek={onSelectWeek}
          selectedDay={selectedDay}
          onSelectDay={onSelectDay}
          selectedTopic={selectedTopic}
          onSelectTopic={onSelectTopic}
          days={souMatomeDays}
          topics={souMatomeTopics}
          isCustomized={isSouMatomeCustomized}
          onOpenImportModal={onOpenImportModal}
        />
      )}

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Tìm Kanji, hiragana, nghĩa Việt, chủ đề, ví dụ..."
          ariaLabel="Tìm kiếm từ vựng N5–N3"
          className="md:col-span-5"
        />

        <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Lọc theo trạng thái học"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as VocabStatusFilter)}
            className="min-h-[40px] px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="with-example">Có câu ví dụ</option>
            <option value="starred">Đã đánh dấu sao ({starredCount})</option>
            <option value="unmastered">Chưa thuộc</option>
            <option value="mastered">Đã thuộc ({learnedCount})</option>
          </select>

          <select
            aria-label="Lọc theo nhóm động từ"
            value={verbFilter}
            onChange={(e) => onVerbFilterChange(e.target.value as VerbFilter)}
            className="min-h-[40px] px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Chi tiết ĐT: Tất cả</option>
            <option value="V1">Nhóm V1 (Godan)</option>
            <option value="V2">Nhóm V2 (Ichidan)</option>
            <option value="V3">Nhóm V3 (する/くる)</option>
            <option value="vi">Tự động từ</option>
            <option value="vt">Tha động từ</option>
            <option value="pair">Có cặp tự ⇄ tha</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800 cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Part-of-Speech Category Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <Filter size={13} className="text-slate-400 shrink-0 mr-1" />
        <button
          onClick={() => onSelectCategory("all")}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
            selectedCategory === "all"
              ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          Tất cả ({categoryCounts.all?.toLocaleString("vi-VN") || 0})
        </button>
        {VOCAB_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              selectedCategory === cat
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {cat} ({(categoryCounts[cat] || 0).toLocaleString("vi-VN")})
          </button>
        ))}
      </div>
    </div>
  );
}
