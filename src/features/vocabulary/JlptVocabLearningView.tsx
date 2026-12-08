import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { StatusToast } from "../../components/ui/StatusToast";
import { useJapaneseSpeech } from "../../hooks/useJapaneseSpeech";
import { useLocalStorageSet } from "../../hooks/useLocalStorageSet";
import { usePagination } from "../../hooks/usePagination";
import { JlptVocabFiltersBar } from "./JlptVocabFiltersBar";
import { JlptVocabFlashcard } from "./JlptVocabFlashcard";
import { JlptVocabList } from "./JlptVocabList";
import { JlptVocabQuiz } from "./JlptVocabQuiz";
import { N3DataImportExportModal } from "./N3DataImportExportModal";
import { useJlptVocabData } from "./useJlptVocabData";
import {
  computeJlptCategoryCounts,
  computeJlptScopeCounts,
  DatasetScope,
  filterJlptVocab,
  getSouMatomeDays,
  getSouMatomeTopics,
  mergeTongHopWithSouMatome,
  VerbFilter,
  VocabStatusFilter,
} from "./vocabFilters";

interface JlptVocabLearningViewProps {
  onLookupWord?: (word: string) => void;
}

const ITEMS_PER_PAGE = 50;

export function JlptVocabLearningView({ onLookupWord }: JlptVocabLearningViewProps) {
  const {
    baseItems,
    loading,
    loadError,
    souMatomeItems,
    isSouMatomeCustomized,
    toastMessage,
    dismissToast,
    handleMergeSuccess,
    handleResetToDefault,
  } = useJlptVocabData();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [subMode, setSubMode] = useState<"list" | "flashcard" | "quiz">("list");
  const [selectedScope, setSelectedScope] = useState<DatasetScope>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [verbFilter, setVerbFilter] = useState<VerbFilter>("all");
  const [statusFilter, setStatusFilter] = useState<VocabStatusFilter>("all");
  const [selectedWeek, setSelectedWeek] = useState<number | "all">("all");
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [expandedExamples, setExpandedExamples] = useState<Set<string>>(new Set());

  const { ids: learnedIds, toggle: toggleLearned } = useLocalStorageSet(
    "jlpt_tonghop_vocab_learned",
    ["n3_soumatome_learned"]
  );
  const { ids: starredIds, toggle: toggleStarred } = useLocalStorageSet(
    "jlpt_tonghop_vocab_starred",
    ["n3_soumatome_starred"]
  );
  const { speak } = useJapaneseSpeech(0.9);
  const speakVocab = useCallback(
    (text: string) => speak(text, { sanitize: true }),
    [speak]
  );

  const items = useMemo(
    () => mergeTongHopWithSouMatome(baseItems, souMatomeItems),
    [baseItems, souMatomeItems]
  );

  const scopeCounts = useMemo(() => computeJlptScopeCounts(items), [items]);
  const souMatomeDays = useMemo(
    () => getSouMatomeDays(souMatomeItems, selectedWeek),
    [souMatomeItems, selectedWeek]
  );
  const souMatomeTopics = useMemo(
    () => getSouMatomeTopics(souMatomeItems, selectedWeek, selectedDay),
    [souMatomeItems, selectedWeek, selectedDay]
  );
  const categoryCounts = useMemo(
    () => computeJlptCategoryCounts(items, selectedScope),
    [items, selectedScope]
  );

  const filteredItems = useMemo(
    () =>
      filterJlptVocab(items, {
        selectedScope,
        selectedWeek,
        selectedDay,
        selectedTopic,
        selectedCategory,
        verbFilter,
        statusFilter,
        searchQuery: deferredSearch,
        starredIds,
        learnedIds,
      }),
    [
      items,
      selectedScope,
      selectedWeek,
      selectedDay,
      selectedTopic,
      selectedCategory,
      verbFilter,
      statusFilter,
      deferredSearch,
      starredIds,
      learnedIds,
    ]
  );

  const { page, totalPages, pageItems, goPrev, goNext } = usePagination(
    filteredItems,
    ITEMS_PER_PAGE,
    [
      selectedScope,
      selectedWeek,
      selectedDay,
      selectedTopic,
      selectedCategory,
      verbFilter,
      statusFilter,
      deferredSearch,
    ]
  );

  const handleSelectScope = (scope: DatasetScope) => {
    setSelectedScope(scope);
    if (scope !== "soumatome") {
      setSelectedWeek("all");
      setSelectedDay("all");
      setSelectedTopic("all");
    }
  };

  const handleResetFilters = () => {
    setSelectedScope("all");
    setSelectedWeek("all");
    setSelectedDay("all");
    setSelectedTopic("all");
    setSelectedCategory("all");
    setVerbFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  };

  const handleToggleExpandExample = (id: string) => {
    setExpandedExamples((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3 shadow-sm">
        <div className="w-8 h-8 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Đang tải kho từ vựng N5–N4–N3 & Sou Matome N3...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-2xl p-6 text-center text-rose-700 dark:text-rose-300">
        <p className="font-bold text-sm">Không thể tải dữ liệu từ vựng</p>
        <p className="text-xs mt-1">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {toastMessage && (
        <StatusToast variant="success" message={toastMessage} onDismiss={dismissToast} />
      )}

      <JlptVocabFiltersBar
        scopeCounts={scopeCounts}
        selectedScope={selectedScope}
        onSelectScope={handleSelectScope}
        subMode={subMode}
        onChangeSubMode={setSubMode}
        learnedCount={learnedIds.size}
        starredCount={starredIds.size}
        selectedWeek={selectedWeek}
        onSelectWeek={setSelectedWeek}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        souMatomeDays={souMatomeDays}
        souMatomeTopics={souMatomeTopics}
        isSouMatomeCustomized={isSouMatomeCustomized}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        verbFilter={verbFilter}
        onVerbFilterChange={setVerbFilter}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categoryCounts={categoryCounts}
        onResetFilters={handleResetFilters}
      />

      {subMode === "list" && (
        <JlptVocabList
          totalFilteredCount={filteredItems.length}
          page={page}
          totalPages={totalPages}
          pageItems={pageItems}
          onPrevPage={goPrev}
          onNextPage={goNext}
          starredIds={starredIds}
          learnedIds={learnedIds}
          expandedExamples={expandedExamples}
          onToggleStarred={toggleStarred}
          onToggleLearned={toggleLearned}
          onToggleExpandExample={handleToggleExpandExample}
          onSpeak={speakVocab}
          onLookupWord={onLookupWord}
        />
      )}

      {subMode === "flashcard" && (
        <JlptVocabFlashcard
          items={filteredItems}
          starredIds={starredIds}
          learnedIds={learnedIds}
          onToggleStarred={toggleStarred}
          onToggleLearned={toggleLearned}
          onSpeak={speakVocab}
        />
      )}

      {subMode === "quiz" && <JlptVocabQuiz items={filteredItems} onSpeak={speakVocab} />}

      <N3DataImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentItems={souMatomeItems}
        onMergeSuccess={handleMergeSuccess}
        onResetToDefault={handleResetToDefault}
        isCustomized={isSouMatomeCustomized}
      />
    </div>
  );
}
