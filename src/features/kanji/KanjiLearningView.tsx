import { useDeferredValue, useMemo, useState } from "react";
import { StatusToast } from "../../components/ui/StatusToast";
import { useJapaneseSpeech } from "../../hooks/useJapaneseSpeech";
import { usePagination } from "../../hooks/usePagination";
import { useAuth } from "../auth/AuthContext";
import { FirestoreSyncModal } from "../auth/FirestoreSyncModal";
import { KanjiDetailModal } from "./KanjiDetailModal";
import { KanjiFilterBar } from "./KanjiFilterBar";
import { buildUnifiedKanjiItems, filterKanjiItems } from "./kanjiFilters";
import { KanjiFlashcardView } from "./KanjiFlashcardView";
import { KanjiGridView } from "./KanjiGridView";
import { KanjiGuideView } from "./KanjiGuideView";
import { KanjiHeaderTabs } from "./KanjiHeaderTabs";
import { KanjiQuizView } from "./KanjiQuizView";
import {
  DatasetTab,
  KanjiStatusFilter,
  KanjiViewMode,
  ModalWordFilter,
  UnifiedKanjiItem,
} from "./kanjiTypes";
import { KanjiWritingCanvas } from "./KanjiWritingCanvas";
import { OriginalGridModal } from "./OriginalGridModal";
import { useKanjiStudyState } from "./useKanjiStudyState";

export type { KanjiWordItem } from "./kanjiTypes";

const ITEMS_PER_PAGE = 40;

export function KanjiLearningView() {
  const { isAdmin } = useAuth();
  const [datasetTab, setDatasetTab] = useState<DatasetTab>("100_kanji");
  const [viewMode, setViewMode] = useState<KanjiViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [showOriginalImageModal, setShowOriginalImageModal] = useState(false);
  const [showCronModal, setShowCronModal] = useState(false);

  const [selectedCol100, setSelectedCol100] = useState<number | "all">("all");
  const [selectedRow402, setSelectedRow402] = useState<number | "all">("all");
  const [selectedTrang1200, setSelectedTrang1200] = useState<number | "all">("all");
  const [filterRadicalsOnly, setFilterRadicalsOnly] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<KanjiStatusFilter>("all");

  const [selectedUnifiedItem, setSelectedUnifiedItem] = useState<UnifiedKanjiItem | null>(null);
  const [modalWordFilter, setModalWordFilter] = useState<ModalWordFilter>("all");
  const [writingTargetChar, setWritingTargetChar] = useState<string>("与");

  const { speak } = useJapaneseSpeech(0.85);
  const {
    syncStats,
    isSyncing,
    syncProgress,
    syncSuccessToast,
    dismissToast,
    syncError,
    dismissError,
    masteredIds,
    learningIds,
    toggleMastered,
    toggleLearning,
    handleSyncToFirestore,
  } = useKanjiStudyState(isAdmin);

  const rawUnifiedItems = useMemo(() => buildUnifiedKanjiItems(datasetTab), [datasetTab]);

  const filteredList = useMemo(
    () =>
      filterKanjiItems(rawUnifiedItems, {
        datasetTab,
        selectedCol100,
        selectedRow402,
        selectedTrang1200,
        filterRadicalsOnly,
        selectedTopic,
        statusFilter,
        masteredIds,
        learningIds,
        searchQuery: deferredSearch,
      }),
    [
      rawUnifiedItems,
      datasetTab,
      selectedCol100,
      selectedRow402,
      selectedTrang1200,
      filterRadicalsOnly,
      selectedTopic,
      statusFilter,
      masteredIds,
      learningIds,
      deferredSearch,
    ]
  );

  const { page, totalPages, pageItems, goPrev, goNext } = usePagination(
    filteredList,
    ITEMS_PER_PAGE,
    [
      datasetTab,
      selectedCol100,
      selectedRow402,
      selectedTrang1200,
      filterRadicalsOnly,
      selectedTopic,
      statusFilter,
      searchQuery,
    ]
  );

  return (
    <div className="space-y-6">
      {syncError && (
        <StatusToast variant="error" message={syncError} onDismiss={dismissError} />
      )}

      <KanjiHeaderTabs
        datasetTab={datasetTab}
        onSelectDatasetTab={setDatasetTab}
        viewMode={viewMode}
        onSelectViewMode={setViewMode}
        isAdmin={isAdmin}
        syncStats={syncStats}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        syncSuccessToast={syncSuccessToast}
        onDismissToast={dismissToast}
        onOpenCronModal={() => setShowCronModal(true)}
        onSyncToFirestore={handleSyncToFirestore}
        onOpenOriginalModal={() => setShowOriginalImageModal(true)}
      />

      <KanjiFilterBar
        datasetTab={datasetTab}
        rawUnifiedItems={rawUnifiedItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        learningIds={learningIds}
        masteredIds={masteredIds}
        selectedCol100={selectedCol100}
        onSelectCol100={setSelectedCol100}
        selectedRow402={selectedRow402}
        onSelectRow402={setSelectedRow402}
        selectedTrang1200={selectedTrang1200}
        onSelectTrang1200={setSelectedTrang1200}
        filterRadicalsOnly={filterRadicalsOnly}
        onToggleRadicalsOnly={() => setFilterRadicalsOnly((v) => !v)}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
      />

      {viewMode === "grid" && (
        <KanjiGridView
          totalFilteredCount={filteredList.length}
          page={page}
          totalPages={totalPages}
          pagedList={pageItems}
          masteredIds={masteredIds}
          learningIds={learningIds}
          onPrevPage={goPrev}
          onNextPage={goNext}
          onSelectItem={(item) => {
            setSelectedUnifiedItem(item);
            setModalWordFilter("all");
          }}
          onToggleLearning={toggleLearning}
          onToggleMastered={toggleMastered}
        />
      )}

      {viewMode === "flashcard" && (
        <KanjiFlashcardView
          items={filteredList}
          masteredIds={masteredIds}
          onToggleMastered={(id) => toggleMastered(id)}
          onSpeak={(text) => speak(text)}
        />
      )}

      {viewMode === "writing" && (
        <KanjiWritingCanvas
          targetChar={writingTargetChar}
          onSelectTargetChar={setWritingTargetChar}
          quickItems={filteredList}
        />
      )}

      {viewMode === "quiz" && (
        <KanjiQuizView filteredList={filteredList} rawUnifiedItems={rawUnifiedItems} />
      )}

      {viewMode === "guide" && <KanjiGuideView />}

      {selectedUnifiedItem && (
        <KanjiDetailModal
          item={selectedUnifiedItem}
          wordFilter={modalWordFilter}
          onWordFilterChange={setModalWordFilter}
          isMastered={masteredIds.includes(selectedUnifiedItem.id)}
          onClose={() => setSelectedUnifiedItem(null)}
          onSpeak={(text) => speak(text)}
          onPracticeWriting={(char) => {
            setWritingTargetChar(char);
            setViewMode("writing");
            setSelectedUnifiedItem(null);
          }}
          onToggleMastered={(id) => toggleMastered(id)}
        />
      )}

      <OriginalGridModal
        isOpen={showOriginalImageModal}
        onClose={() => setShowOriginalImageModal(false)}
      />

      {isAdmin && (
        <FirestoreSyncModal
          isOpen={showCronModal}
          onClose={() => setShowCronModal(false)}
          defaultTab="cron"
        />
      )}
    </div>
  );
}
