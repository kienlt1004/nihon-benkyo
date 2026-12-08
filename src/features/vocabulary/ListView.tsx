import { useState } from "react";
import { BookOpen, CheckCircle, Star } from "lucide-react";
import { PaginationBar } from "../../components/ui/PaginationBar";
import { SearchInput } from "../../components/ui/SearchInput";
import type { VocabularyItem } from "../../data/vocabulary";
import { usePagination } from "../../hooks/usePagination";
import { useAuth } from "../auth/AuthContext";
import { ListDesktopTable } from "./ListDesktopTable";
import { ListMobileCards } from "./ListMobileCards";
import { filterN4Vocabulary, N4ListFilterType } from "./vocabFilters";

const PAGE_SIZE = 50;

interface ListViewProps {
  data: VocabularyItem[];
  selectedLesson: number | "all";
  onSelectLesson: (lesson: number | "all") => void;
  lessons: number[];
  onLookupWord: (word: string) => void;
}

export function ListView({
  data,
  selectedLesson,
  onSelectLesson,
  lessons,
  onLookupWord,
}: ListViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<N4ListFilterType>("all");
  const { starredWordIds, toggleStarWord, masteredWordIds, toggleMasteredWord } = useAuth();

  const starredSet = new Set(starredWordIds);
  const masteredSet = new Set(masteredWordIds);

  const lessonStarredCount = data.reduce(
    (count, item) => (starredSet.has(String(item.id)) ? count + 1 : count),
    0
  );
  const lessonMasteredCount = data.reduce(
    (count, item) => (masteredSet.has(String(item.id)) ? count + 1 : count),
    0
  );

  const displayData = filterN4Vocabulary(
    data,
    searchQuery,
    filterType,
    starredWordIds,
    masteredWordIds
  );

  const { page, totalPages, pageItems, goPrev, goNext } = usePagination(displayData, PAGE_SIZE, [
    selectedLesson,
    searchQuery,
    filterType,
  ]);

  const startOffset = (page - 1) * PAGE_SIZE;

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterType("all");
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Tìm theo từ vựng, Hán Việt, ý nghĩa hoặc ví dụ..."
            ariaLabel="Tìm kiếm từ vựng N4"
            className="flex-1"
            iconSize={17}
          />

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="vocab-lesson-select" className="sr-only">
              Chọn bài học
            </label>
            <select
              id="vocab-lesson-select"
              aria-label="Chọn bài học"
              value={selectedLesson === "all" ? "all" : String(selectedLesson)}
              onChange={(e) => {
                const val = e.target.value;
                onSelectLesson(val === "all" ? "all" : Number(val));
              }}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Tất cả bài</option>
              {lessons.map((lesson) => (
                <option key={lesson} value={lesson}>
                  {lesson === 35 ? "Đề 30 (Dora)" : `Bài ${lesson}`}
                </option>
              ))}
            </select>

            <div role="group" aria-label="Lọc trạng thái từ vựng" className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={filterType === "all"}
                onClick={() => setFilterType("all")}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                  filterType === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Tất cả ({data.length})
              </button>
              <button
                type="button"
                aria-pressed={filterType === "starred"}
                onClick={() => setFilterType("starred")}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  filterType === "starred"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <Star size={14} aria-hidden="true" />
                <span>Đã lưu ({lessonStarredCount})</span>
              </button>
              <button
                type="button"
                aria-pressed={filterType === "mastered"}
                onClick={() => setFilterType("mastered")}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  filterType === "mastered"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <CheckCircle size={14} aria-hidden="true" />
                <span>Đã thuộc ({lessonMasteredCount})</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">
            {displayData.length > 0
              ? `Hiển thị ${startOffset + 1}–${Math.min(
                  startOffset + pageItems.length,
                  displayData.length
                )} trên ${displayData.length} từ`
              : "Không có kết quả phù hợp"}
          </span>
          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPrev={() => goPrev(false)}
            onNext={() => goNext(false)}
          />
        </div>
      </div>

      {pageItems.length > 0 ? (
        <>
          <ListDesktopTable
            items={pageItems}
            startOffset={startOffset}
            starredSet={starredSet}
            masteredSet={masteredSet}
            onToggleStar={toggleStarWord}
            onToggleMastered={toggleMasteredWord}
            onLookupWord={onLookupWord}
          />
          <ListMobileCards
            items={pageItems}
            startOffset={startOffset}
            starredSet={starredSet}
            masteredSet={masteredSet}
            onToggleStar={toggleStarWord}
            onToggleMastered={toggleMasteredWord}
            onLookupWord={onLookupWord}
          />
          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPrev={() => goPrev(true)}
            onNext={() => goNext(true)}
            centered
          />
        </>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 py-14 px-6 text-center space-y-3">
          <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <BookOpen size={20} aria-hidden="true" />
          </div>
          <p className="text-slate-700 dark:text-slate-300 text-sm max-w-md mx-auto">
            {filterType === "starred"
              ? "Chưa có từ nào được lưu trong bài này. Nhấn biểu tượng ngôi sao để lưu từ cần ôn."
              : filterType === "mastered"
              ? "Chưa có từ nào được đánh dấu đã thuộc trong bài này."
              : `Không tìm thấy từ vựng phù hợp với "${searchQuery}".`}
          </p>
          {(searchQuery || filterType !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      )}
    </div>
  );
}
