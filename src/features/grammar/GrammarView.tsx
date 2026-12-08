import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Layers, List } from "lucide-react";
import { GrammarItem } from "../../data/grammar";
import {
  JlptGrammarItem,
  JlptLevel,
  loadTongHopGrammar,
} from "../../data/tongHopLoader";
import { useJapaneseSpeech } from "../../hooks/useJapaneseSpeech";
import { useLocalStorageSet } from "../../hooks/useLocalStorageSet";
import { usePagination } from "../../hooks/usePagination";
import { getErrorMessage } from "../../utils/errorMessage";
import { CoreGrammarTable } from "./CoreGrammarTable";
import { GrammarComparisonTab } from "./GrammarComparisonTab";
import {
  computeJlptGrammarLevelCounts,
  filterCoreN4Grammar,
  filterJlptGrammar,
  GrammarStatusFilter,
  GrammarSubTab,
} from "./grammarFilters";
import { GrammarSubTabsBar } from "./GrammarSubTabsBar";
import { JlptGrammarFlashcard } from "./JlptGrammarFlashcard";
import { JlptGrammarList } from "./JlptGrammarList";

interface GrammarViewProps {
  data: GrammarItem[];
  onLookupGrammar: (structure: string) => void;
}

const GRAMMAR_PAGE_SIZE = 30;

export function GrammarView({ data, onLookupGrammar }: GrammarViewProps) {
  const [subTab, setSubTab] = useState<GrammarSubTab>("jlpt");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);

  const [jlptGrammar, setJlptGrammar] = useState<JlptGrammarItem[]>([]);
  const [jlptLoading, setJlptLoading] = useState(true);
  const [jlptError, setJlptError] = useState<string | null>(null);
  const [jlptLevel, setJlptLevel] = useState<JlptLevel | "all">("all");
  const [jlptStatus, setJlptStatus] = useState<GrammarStatusFilter>("all");
  const [jlptViewMode, setJlptViewMode] = useState<"list" | "flashcard">("list");
  const [expandedDetailIds, setExpandedDetailIds] = useState<Set<string>>(new Set());

  const { ids: learnedGrammarIds, toggle: toggleLearned } = useLocalStorageSet(
    "jlpt_tonghop_grammar_learned"
  );
  const { ids: starredGrammarIds, toggle: toggleStarred } = useLocalStorageSet(
    "jlpt_tonghop_grammar_starred"
  );
  const { speak } = useJapaneseSpeech(0.9);

  useEffect(() => {
    let active = true;
    setJlptLoading(true);
    loadTongHopGrammar()
      .then((res) => {
        if (!active) return;
        setJlptGrammar(res);
        setJlptLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setJlptError(getErrorMessage(err, "Lỗi tải dữ liệu ngữ pháp"));
        setJlptLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleExpandDetail = (id: string) => {
    setExpandedDetailIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const levelCounts = useMemo(
    () => computeJlptGrammarLevelCounts(jlptGrammar),
    [jlptGrammar]
  );

  const filteredJlptGrammar = useMemo(
    () =>
      filterJlptGrammar(jlptGrammar, {
        level: jlptLevel,
        status: jlptStatus,
        searchQuery: deferredSearch,
        starredIds: starredGrammarIds,
        learnedIds: learnedGrammarIds,
      }),
    [jlptGrammar, jlptLevel, jlptStatus, deferredSearch, starredGrammarIds, learnedGrammarIds]
  );

  const { page, totalPages, pageItems, goPrev, goNext } = usePagination(
    filteredJlptGrammar,
    GRAMMAR_PAGE_SIZE,
    [jlptLevel, jlptStatus, deferredSearch]
  );

  const de30ItemsCount = useMemo(
    () => data.filter((item) => item.id >= 31 && item.id <= 44).length,
    [data]
  );

  const displayData = useMemo(
    () =>
      subTab === "all" || subTab === "de30"
        ? filterCoreN4Grammar(data, subTab, searchQuery)
        : [],
    [data, subTab, searchQuery]
  );

  return (
    <div className="space-y-4">
      <GrammarSubTabsBar
        subTab={subTab}
        onSelectSubTab={setSubTab}
        jlptCount={jlptGrammar.length}
        coreCount={data.length}
        de30Count={de30ItemsCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {subTab === "jlpt" ? (
        <div className="space-y-4">
          {jlptLoading ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3 shadow-sm">
              <div className="w-7 h-7 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Đang tải 671 điểm ngữ pháp N5–N4–N3...
              </p>
            </div>
          ) : jlptError ? (
            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-2xl p-6 text-center text-rose-700 dark:text-rose-300 text-sm font-semibold">
              {jlptError}
            </div>
          ) : (
            <>
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tất cả", count: levelCounts.all },
                      { id: "N5", label: "N5", count: levelCounts.N5 },
                      { id: "N4", label: "N4", count: levelCounts.N4 },
                      { id: "N3", label: "N3", count: levelCounts.N3 },
                    ] as const
                  ).map((lvl) => {
                    const active = jlptLevel === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        onClick={() => setJlptLevel(lvl.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                        }`}
                      >
                        <span>{lvl.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {lvl.count}
                        </span>
                      </button>
                    );
                  })}

                  <select
                    value={jlptStatus}
                    onChange={(e) => setJlptStatus(e.target.value as GrammarStatusFilter)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
                  >
                    <option value="all">Mọi trạng thái</option>
                    <option value="starred">Đã lưu ({starredGrammarIds.size})</option>
                    <option value="unmastered">Chưa thuộc</option>
                    <option value="mastered">Đã thuộc ({learnedGrammarIds.size})</option>
                  </select>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    <button
                      onClick={() => setJlptViewMode("list")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                        jlptViewMode === "list"
                          ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <List size={13} /> Danh sách
                    </button>
                    <button
                      onClick={() => setJlptViewMode("flashcard")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                        jlptViewMode === "flashcard"
                          ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <Layers size={13} /> Flashcard
                    </button>
                  </div>

                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {filteredJlptGrammar.length} mẫu
                  </span>
                </div>
              </div>

              {jlptViewMode === "list" ? (
                <JlptGrammarList
                  totalCount={filteredJlptGrammar.length}
                  page={page}
                  totalPages={totalPages}
                  pageItems={pageItems}
                  onPrevPage={goPrev}
                  onNextPage={goNext}
                  starredIds={starredGrammarIds}
                  learnedIds={learnedGrammarIds}
                  expandedDetailIds={expandedDetailIds}
                  onToggleStarred={toggleStarred}
                  onToggleLearned={toggleLearned}
                  onToggleExpandDetail={toggleExpandDetail}
                  onSpeak={(text) => speak(text)}
                  onLookupGrammar={onLookupGrammar}
                />
              ) : (
                <JlptGrammarFlashcard
                  items={filteredJlptGrammar}
                  starredIds={starredGrammarIds}
                  learnedIds={learnedGrammarIds}
                  onToggleStarred={toggleStarred}
                  onToggleLearned={toggleLearned}
                  onSpeak={(text) => speak(text)}
                />
              )}
            </>
          )}
        </div>
      ) : subTab === "all" || subTab === "de30" ? (
        <CoreGrammarTable
          subTab={subTab}
          items={displayData}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery("")}
          onOpenCompare={() => setSubTab("compare")}
          onLookupGrammar={onLookupGrammar}
        />
      ) : (
        <GrammarComparisonTab />
      )}
    </div>
  );
}
