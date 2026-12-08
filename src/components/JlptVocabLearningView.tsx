import React, { useState, useEffect, useMemo, useDeferredValue } from "react";
import {
  loadTongHopVocab,
  JlptVocabItem,
  JlptLevel,
} from "../data/tongHopLoader";
import {
  tuVungN3SouMatomeData,
  TuVungN3SouMatomeItem,
} from "../data/tuVungN3SouMatome";
import { N3DataImportExportModal } from "./N3DataImportExportModal";
import {
  Search,
  Volume2,
  VolumeX,
  Layers,
  List,
  CheckSquare,
  Star,
  CheckCircle2,
  Sparkles,
  Shuffle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowLeftRight,
  Filter,
  RotateCcw,
  Database,
  BookOpen,
} from "lucide-react";

interface JlptVocabLearningViewProps {
  onLookupWord?: (word: string) => void;
}

const ITEMS_PER_PAGE = 50;
const CATEGORIES = [
  "Danh từ",
  "Động từ",
  "Tính từ い",
  "Tính từ な",
  "Phó từ",
  "Khác",
] as const;

type DatasetScope = "all" | JlptLevel | "soumatome";

function mapSouMatomeTypeToCategory(
  type: TuVungN3SouMatomeItem["type"],
  hiragana: string,
  japanese: string
): string {
  if (type === "noun") return "Danh từ";
  if (type === "verb") return "Động từ";
  if (type === "adverb") return "Phó từ";
  if (type === "adj") {
    const clean = (hiragana || japanese).trim();
    if (clean.endsWith("い") && !clean.endsWith("きれい")) {
      return "Tính từ い";
    }
    return "Tính từ な";
  }
  return "Khác";
}

export function JlptVocabLearningView({ onLookupWord }: JlptVocabLearningViewProps) {
  const [baseItems, setBaseItems] = useState<JlptVocabItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Sou Matome dataset state (supports user JSON/CSV imports persisted in localStorage)
  const [souMatomeItems, setSouMatomeItems] = useState<TuVungN3SouMatomeItem[]>(() => {
    try {
      const saved = localStorage.getItem("n3_soumatome_all_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return tuVungN3SouMatomeData;
  });
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("n3_soumatome_all_data", JSON.stringify(souMatomeItems));
    } catch {}
  }, [souMatomeItems]);

  // Filters & Navigation
  const [subMode, setSubMode] = useState<"list" | "flashcard" | "quiz">("list");
  const [selectedScope, setSelectedScope] = useState<DatasetScope>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [verbFilter, setVerbFilter] = useState<
    "all" | "V1" | "V2" | "V3" | "vi" | "vt" | "pair"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "with-example" | "starred" | "unmastered" | "mastered"
  >("all");

  // Sou Matome specific filters (Week / Day / Topic)
  const [selectedWeek, setSelectedWeek] = useState<number | "all">("all");
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");

  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [page, setPage] = useState(1);
  const [expandedExamples, setExpandedExamples] = useState<Set<string>>(new Set());

  // Progress persistence (also inherits any prior Sou Matome learned/starred ids)
  const [learnedIds, setLearnedIds] = useState<Set<string>>(() => {
    const merged = new Set<string>();
    try {
      const saved = localStorage.getItem("jlpt_tonghop_vocab_learned");
      if (saved) {
        for (const id of JSON.parse(saved)) merged.add(id);
      }
      const smSaved = localStorage.getItem("n3_soumatome_learned");
      if (smSaved) {
        for (const id of JSON.parse(smSaved)) merged.add(id);
      }
    } catch {}
    return merged;
  });

  const [starredIds, setStarredIds] = useState<Set<string>>(() => {
    const merged = new Set<string>();
    try {
      const saved = localStorage.getItem("jlpt_tonghop_vocab_starred");
      if (saved) {
        for (const id of JSON.parse(saved)) merged.add(id);
      }
      const smSaved = localStorage.getItem("n3_soumatome_starred");
      if (smSaved) {
        for (const id of JSON.parse(smSaved)) merged.add(id);
      }
    } catch {}
    return merged;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "jlpt_tonghop_vocab_learned",
        JSON.stringify(Array.from(learnedIds))
      );
    } catch {}
  }, [learnedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "jlpt_tonghop_vocab_starred",
        JSON.stringify(Array.from(starredIds))
      );
    } catch {}
  }, [starredIds]);

  // Load main N5-N4-N3 dataset
  useEffect(() => {
    let active = true;
    setLoading(true);
    loadTongHopVocab()
      .then((data) => {
        if (!active) return;
        setBaseItems(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Merge tongHop base items with Sou Matome N3 items seamlessly (no duplicates)
  const items = useMemo<JlptVocabItem[]>(() => {
    if (baseItems.length === 0) return [];

    // Shallow clone base items and map first exact word match for fast Sou Matome enrichment
    const merged: JlptVocabItem[] = baseItems.map((item) => ({ ...item }));
    const wordToIndex = new Map<string, number>();
    for (let i = 0; i < merged.length; i++) {
      const key = merged[i].word.trim();
      if (!wordToIndex.has(key)) {
        wordToIndex.set(key, i);
      }
    }

    for (const sm of souMatomeItems) {
      const existingIdx = wordToIndex.get(sm.japanese.trim());
      const smMeta = {
        id: sm.id,
        stt: sm.stt,
        week: sm.week,
        weekTitle: sm.weekTitle,
        day: sm.day,
        dayTitle: sm.dayTitle,
        topic: sm.category,
      };

      if (existingIdx !== undefined && !merged[existingIdx].souMatome) {
        const target = merged[existingIdx];
        target.souMatome = smMeta;
        if (sm.exampleSentence) {
          const existingExamples = target.examples ? [...target.examples] : [];
          const hasExample = existingExamples.some(
            (ex) => ex.jp.trim() === sm.exampleSentence!.trim()
          );
          if (!hasExample) {
            existingExamples.push({
              jp: sm.exampleSentence,
              vi: sm.exampleMeaning,
            });
          }
          target.examples = existingExamples;
        }
      } else {
        const newExamples = sm.exampleSentence
          ? [{ jp: sm.exampleSentence, vi: sm.exampleMeaning }]
          : undefined;
        merged.push({
          id: sm.id,
          level: "N3",
          category: mapSouMatomeTypeToCategory(sm.type, sm.hiragana, sm.japanese),
          word: sm.japanese,
          reading: sm.hiragana || undefined,
          meaning: sm.vietnamese,
          examples: newExamples,
          source: `Sou Matome N3 · ${sm.dayTitle} (${sm.category})`,
          posSource: "app",
          souMatome: smMeta,
        });
      }
    }

    return merged;
  }, [baseItems, souMatomeItems]);

  const handleMergeSuccess = (
    merged: TuVungN3SouMatomeItem[],
    stats: { added: number; updated: number }
  ) => {
    setSouMatomeItems(merged);
    setToastMessage(
      `Đã ghép thành công vào kho N3 Sou Matome: +${stats.added} từ mới, ${stats.updated} từ cập nhật!`
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleResetToDefault = () => {
    setSouMatomeItems(tuVungN3SouMatomeData);
    try {
      localStorage.removeItem("n3_soumatome_all_data");
    } catch {}
    setToastMessage("Đã khôi phục về 415 từ Sou Matome N3 gốc.");
    setTimeout(() => setToastMessage(null), 4000);
  };

  const speakJapanese = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/〜|～|（.*?）|\(.*?\)/g, "").trim() || text;
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const toggleLearned = (id: string) => {
    setLearnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleStarred = (id: string) => {
    setStarredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpandExample = (id: string) => {
    setExpandedExamples((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Scope counts
  const scopeCounts = useMemo(() => {
    const counts = { all: items.length, N5: 0, N4: 0, N3: 0, soumatome: 0 };
    for (const item of items) {
      counts[item.level]++;
      if (item.souMatome) counts.soumatome++;
    }
    return counts;
  }, [items]);

  // Available days & topics for Sou Matome filter strip
  const souMatomeDays = useMemo(() => {
    const dayMap = new Map<number, string>();
    for (const sm of souMatomeItems) {
      if (selectedWeek !== "all" && sm.week !== selectedWeek) continue;
      if (!dayMap.has(sm.day)) {
        dayMap.set(sm.day, sm.dayTitle);
      }
    }
    return Array.from(dayMap.entries()).sort((a, b) => a[0] - b[0]);
  }, [souMatomeItems, selectedWeek]);

  const souMatomeTopics = useMemo(() => {
    const set = new Set<string>();
    for (const sm of souMatomeItems) {
      if (selectedWeek !== "all" && sm.week !== selectedWeek) continue;
      if (selectedDay !== "all" && sm.day !== selectedDay) continue;
      set.add(sm.category);
    }
    return Array.from(set);
  }, [souMatomeItems, selectedWeek, selectedDay]);

  // Category counts for currently selected scope
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: 0 };
    for (const cat of CATEGORIES) map[cat] = 0;
    for (const item of items) {
      if (selectedScope === "soumatome") {
        if (!item.souMatome) continue;
      } else if (selectedScope !== "all" && item.level !== selectedScope) {
        continue;
      }
      map.all++;
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [items, selectedScope]);

  // Filtered dataset
  const filteredItems = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedScope === "soumatome") {
        if (!item.souMatome) return false;
        if (selectedWeek !== "all" && item.souMatome.week !== selectedWeek) return false;
        if (selectedDay !== "all" && item.souMatome.day !== selectedDay) return false;
        if (selectedTopic !== "all" && item.souMatome.topic !== selectedTopic) return false;
      } else if (selectedScope !== "all" && item.level !== selectedScope) {
        return false;
      }

      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;

      if (verbFilter !== "all") {
        if (verbFilter === "V1" || verbFilter === "V2" || verbFilter === "V3") {
          if (item.verbGroup !== verbFilter) return false;
        } else if (verbFilter === "vi") {
          if (!item.transitivity?.includes("Tự")) return false;
        } else if (verbFilter === "vt") {
          if (!item.transitivity?.includes("Tha")) return false;
        } else if (verbFilter === "pair") {
          if (!item.pair) return false;
        }
      }

      if (statusFilter === "with-example" && (!item.examples || item.examples.length === 0)) {
        return false;
      }
      if (statusFilter === "starred" && !starredIds.has(item.id)) return false;
      if (statusFilter === "mastered" && !learnedIds.has(item.id)) return false;
      if (statusFilter === "unmastered" && learnedIds.has(item.id)) return false;

      if (q) {
        const matchWord = item.word.toLowerCase().includes(q);
        const matchReading = item.reading?.toLowerCase().includes(q) ?? false;
        const matchMeaning = item.meaning.toLowerCase().includes(q);
        const matchPair = item.pair?.toLowerCase().includes(q) ?? false;
        const matchSource = item.source?.toLowerCase().includes(q) ?? false;
        const matchTopic = item.souMatome?.topic.toLowerCase().includes(q) ?? false;
        const matchEx =
          item.examples?.some(
            (ex) =>
              ex.jp.toLowerCase().includes(q) ||
              (ex.vi?.toLowerCase().includes(q) ?? false)
          ) ?? false;
        if (
          !matchWord &&
          !matchReading &&
          !matchMeaning &&
          !matchPair &&
          !matchSource &&
          !matchTopic &&
          !matchEx
        ) {
          return false;
        }
      }
      return true;
    });

    // Preserve Sou Matome textbook order (stt) when viewing the Sou Matome scope
    if (selectedScope === "soumatome") {
      list.sort((a, b) => (a.souMatome?.stt ?? 0) - (b.souMatome?.stt ?? 0));
    }

    return list;
  }, [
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
  ]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [
    selectedScope,
    selectedWeek,
    selectedDay,
    selectedTopic,
    selectedCategory,
    verbFilter,
    statusFilter,
    deferredSearch,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, safePage]);

  // ================= FLASHCARD STATE =================
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
    const indices = filteredItems.map((_, idx) => idx);
    if (isShuffled) {
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
    }
    setShuffledIndices(indices);
  }, [filteredItems, isShuffled]);

  const activeCard =
    filteredItems.length > 0 && shuffledIndices.length > 0
      ? filteredItems[shuffledIndices[cardIndex] ?? 0]
      : undefined;

  useEffect(() => {
    if (subMode === "flashcard" && autoPlayAudio && activeCard) {
      speakJapanese(activeCard.reading || activeCard.word);
    }
  }, [subMode, cardIndex, autoPlayAudio, activeCard]);

  // ================= QUIZ STATE =================
  const [quizType, setQuizType] = useState<"meaning" | "reading">("meaning");
  const [quizItems, setQuizItems] = useState<
    {
      item: JlptVocabItem;
      options: string[];
      correctIndex: number;
    }[]
  >([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const buildQuiz = (pool: JlptVocabItem[], mode: "meaning" | "reading") => {
    const validPool =
      mode === "reading"
        ? pool.filter((x) => x.reading && x.reading !== x.word)
        : pool.filter((x) => x.meaning);
    if (validPool.length < 4) {
      setQuizItems([]);
      return;
    }
    const shuffled = [...validPool].sort(() => Math.random() - 0.5).slice(0, 15);
    const questions = shuffled.map((target) => {
      const targetVal = mode === "reading" ? target.reading! : target.meaning;
      const distractors: string[] = [];
      let attempts = 0;
      while (distractors.length < 3 && attempts < 80) {
        attempts++;
        const cand = validPool[Math.floor(Math.random() * validPool.length)];
        const val = mode === "reading" ? cand.reading! : cand.meaning;
        if (val && val !== targetVal && !distractors.includes(val)) {
          distractors.push(val);
        }
      }
      const options = [targetVal, ...distractors].sort(() => Math.random() - 0.5);
      return {
        item: target,
        options,
        correctIndex: options.indexOf(targetVal),
      };
    });
    setQuizItems(questions);
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  useEffect(() => {
    if (subMode === "quiz") {
      buildQuiz(filteredItems, quizType);
    }
  }, [subMode, filteredItems, quizType]);

  const levelBadgeClass = (lvl: JlptLevel) => {
    if (lvl === "N5")
      return "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    if (lvl === "N4")
      return "bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    return "bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800";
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
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-emerald-600 hover:text-emerald-800 p-1 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Top Level Selector + Study Mode Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* JLPT Level + Sou Matome N3 Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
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
                  onClick={() => {
                    setSelectedScope(tab.id);
                    if (tab.id !== "soumatome") {
                      setSelectedWeek("all");
                      setSelectedDay("all");
                      setSelectedTopic("all");
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    active
                      ? isSm
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : isSm
                      ? "bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {isSm && <BookOpen size={13} />}
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : isSm
                        ? "bg-blue-200/80 dark:bg-blue-900/80 text-blue-900 dark:text-blue-200"
                        : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {tab.count.toLocaleString("vi-VN")}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sub-mode Switcher + Progress */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setSubMode("list")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  subMode === "list"
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <List size={14} />
                <span>Danh sách</span>
              </button>
              <button
                onClick={() => setSubMode("flashcard")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  subMode === "flashcard"
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Layers size={14} />
                <span>Flashcards</span>
              </button>
              <button
                onClick={() => setSubMode("quiz")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  subMode === "quiz"
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <CheckSquare size={14} />
                <span>Quiz</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-emerald-600 dark:text-emerald-400">
                Thuộc: <strong>{learnedIds.size}</strong>
              </span>
              <span>•</span>
              <span className="text-amber-600 dark:text-amber-400">
                Lưu: <strong>{starredIds.size}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Sou Matome N3 Week / Day / Topic Filter Strip */}
        {selectedScope === "soumatome" && (
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                  Tuần:
                </span>
                <button
                  onClick={() => {
                    setSelectedWeek("all");
                    setSelectedDay("all");
                    setSelectedTopic("all");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedWeek === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  Tất cả tuần
                </button>
                <button
                  onClick={() => {
                    setSelectedWeek(1);
                    setSelectedDay("all");
                    setSelectedTopic("all");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedWeek === 1
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  Tuần 1: Việc nhà (家事)
                </button>
                <button
                  onClick={() => {
                    setSelectedWeek(2);
                    setSelectedDay("all");
                    setSelectedTopic("all");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedWeek === 2
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  Tuần 2: Ra ngoài & Đi tàu (外出)
                </button>
              </div>

              <button
                onClick={() => setIsImportModalOpen(true)}
                className="px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Nhập thêm từ vựng JSON/CSV hoặc xuất dữ liệu Sou Matome N3"
              >
                <Database size={13} />
                <span>Nhập / Xuất Sou Matome</span>
                {souMatomeItems.length !== tuVungN3SouMatomeData.length && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
            </div>

            {/* Day selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                Ngày:
              </span>
              <button
                onClick={() => {
                  setSelectedDay("all");
                  setSelectedTopic("all");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  selectedDay === "all"
                    ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Tất cả ngày
              </button>
              {souMatomeDays.map(([dayNum, dayTitle]) => (
                <button
                  key={dayNum}
                  onClick={() => {
                    setSelectedDay(dayNum);
                    setSelectedTopic("all");
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    selectedDay === dayNum
                      ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {dayTitle}
                </button>
              ))}
            </div>

            {/* Topic selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                Chủ đề:
              </span>
              <button
                onClick={() => setSelectedTopic("all")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  selectedTopic === "all"
                    ? "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Tất cả ({souMatomeTopics.length})
              </button>
              {souMatomeTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    selectedTopic === topic
                      ? "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="md:col-span-5 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              size={16}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm Kanji, hiragana, nghĩa Việt, chủ đề, ví dụ..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="with-example">Có câu ví dụ</option>
              <option value="starred">Đã đánh dấu sao ({starredIds.size})</option>
              <option value="unmastered">Chưa thuộc</option>
              <option value="mastered">Đã thuộc ({learnedIds.size})</option>
            </select>

            {/* Verb sub-filter */}
            <select
              value={verbFilter}
              onChange={(e) => setVerbFilter(e.target.value as typeof verbFilter)}
              className="px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Chi tiết ĐT: Tất cả</option>
              <option value="V1">Nhóm V1 (Godan)</option>
              <option value="V2">Nhóm V2 (Ichidan)</option>
              <option value="V3">Nhóm V3 (する/くる)</option>
              <option value="vi">Tự động từ</option>
              <option value="vt">Tha động từ</option>
              <option value="pair">Có cặp tự ⇄ tha</option>
            </select>

            {(selectedScope !== "all" ||
              selectedCategory !== "all" ||
              verbFilter !== "all" ||
              statusFilter !== "all" ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedScope("all");
                  setSelectedWeek("all");
                  setSelectedDay("all");
                  setSelectedTopic("all");
                  setSelectedCategory("all");
                  setVerbFilter("all");
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
                className="px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800 cursor-pointer"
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
            onClick={() => setSelectedCategory("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              selectedCategory === "all"
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Tất cả ({categoryCounts.all?.toLocaleString("vi-VN") || 0})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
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

      {/* ================= LIST VIEW ================= */}
      {subMode === "list" && (
        <div className="space-y-3">
          {/* Pagination summary bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Tìm thấy{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {filteredItems.length.toLocaleString("vi-VN")}
              </strong>{" "}
              từ vựng
              {filteredItems.length > 0 &&
                ` • Trang ${safePage}/${totalPages}`}
            </span>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <ChevronLeft size={14} /> Trước
                </button>
                <span className="px-2 font-bold text-slate-700 dark:text-slate-300">
                  {safePage} / {totalPages}
                </span>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1 font-semibold"
                >
                  Sau <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>

          {pageItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Không có từ vựng nào khớp với bộ lọc hiện tại.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pageItems.map((item) => {
                const isStarred = starredIds.has(item.id);
                const isLearned = learnedIds.has(item.id);
                const isExpanded = expandedExamples.has(item.id);
                const examples = item.examples || [];
                const visibleExamples = isExpanded ? examples : examples.slice(0, 1);

                return (
                  <div
                    key={item.id}
                    className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 shadow-xs transition-all flex flex-col justify-between gap-2.5 ${
                      isLearned
                        ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800"
                    }`}
                  >
                    <div className="space-y-2">
                      {/* Header: Word + Reading + Actions */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="text-lg font-extrabold text-indigo-950 dark:text-indigo-200 break-words">
                              {item.word}
                            </span>
                            <button
                              onClick={() => speakJapanese(item.reading || item.word)}
                              className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
                              title="Phát âm tiếng Nhật"
                            >
                              <Volume2 size={14} />
                            </button>
                          </div>
                          {item.reading && item.reading !== item.word && (
                            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                              {item.reading}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => toggleStarred(item.id)}
                            className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-300 dark:text-slate-600 hover:text-amber-500 transition-colors cursor-pointer"
                            title={isStarred ? "Bỏ đánh dấu sao" : "Lưu từ trọng tâm"}
                          >
                            <Star
                              size={16}
                              className={isStarred ? "fill-amber-400 text-amber-500" : ""}
                            />
                          </button>
                          <button
                            onClick={() => toggleLearned(item.id)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isLearned
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-300 dark:text-slate-600 hover:text-emerald-600"
                            }`}
                            title={isLearned ? "Đã thuộc" : "Đánh dấu đã thuộc"}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                          {onLookupWord && (
                            <button
                              onClick={() => onLookupWord(item.word)}
                              className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
                              title="Tra cứu AI chi tiết"
                            >
                              <Sparkles size={15} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${levelBadgeClass(
                            item.level
                          )}`}
                        >
                          {item.level}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {item.category}
                        </span>
                        {item.souMatome && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70">
                            Sou Matome • T{item.souMatome.week} N{item.souMatome.day} ({item.souMatome.topic})
                          </span>
                        )}
                        {item.verbGroup && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                            {item.verbGroup}
                          </span>
                        )}
                        {item.transitivity && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                            {item.transitivity}
                          </span>
                        )}
                      </div>

                      {/* Meaning */}
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                        {item.meaning}
                      </p>

                      {/* Transitivity Pair */}
                      {item.pair && (
                        <div className="flex items-start gap-1.5 text-[11px] bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/60 dark:border-amber-900/50 rounded-xl px-2.5 py-1.5 text-amber-900 dark:text-amber-200">
                          <ArrowLeftRight size={13} className="shrink-0 mt-0.5 text-amber-600" />
                          <span>{item.pair}</span>
                        </div>
                      )}

                      {/* Examples */}
                      {visibleExamples.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {visibleExamples.map((ex, idx) => (
                            <div
                              key={idx}
                              className="bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs space-y-0.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                                  {ex.jp}
                                </span>
                                <button
                                  onClick={() => speakJapanese(ex.jp)}
                                  className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 mt-0.5 cursor-pointer"
                                  title="Nghe câu ví dụ"
                                >
                                  <Volume2 size={13} />
                                </button>
                              </div>
                              {ex.vi && (
                                <p className="text-slate-500 dark:text-slate-400">
                                  → {ex.vi}
                                </p>
                              )}
                            </div>
                          ))}
                          {examples.length > 1 && (
                            <button
                              onClick={() => toggleExpandExample(item.id)}
                              className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                              {isExpanded
                                ? "Thu gọn ví dụ"
                                : `Xem thêm ${examples.length - 1} ví dụ...`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Source Footer */}
                    {item.source && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 line-clamp-1">
                        Nguồn: {item.source}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft size={14} /> Trang trước
              </button>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-2">
                {safePage} / {totalPages}
              </span>
              <button
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                Trang sau <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= FLASHCARD VIEW ================= */}
      {subMode === "flashcard" && (
        <div className="max-w-2xl mx-auto space-y-4">
          {!activeCard ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
              Không có thẻ từ vựng nào trong bộ lọc hiện tại.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Thẻ {cardIndex + 1} / {filteredItems.length.toLocaleString("vi-VN")}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAutoPlayAudio((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                      autoPlayAudio
                        ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {autoPlayAudio ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    <span>Tự đọc</span>
                  </button>
                  <button
                    onClick={() => setIsShuffled((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                      isShuffled
                        ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <Shuffle size={14} />
                    <span>Trộn thẻ</span>
                  </button>
                </div>
              </div>

              <div
                onClick={() => setIsFlipped((f) => !f)}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md p-6 sm:p-8 min-h-[320px] flex flex-col justify-between cursor-pointer select-none transition-all hover:border-indigo-300 dark:hover:border-indigo-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${levelBadgeClass(
                        activeCard.level
                      )}`}
                    >
                      {activeCard.level}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {activeCard.category}
                    </span>
                    {activeCard.souMatome && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                        Sou Matome • {activeCard.souMatome.topic}
                      </span>
                    )}
                    {activeCard.verbGroup && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                        {activeCard.verbGroup}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() =>
                        speakJapanese(activeCard.reading || activeCard.word)
                      }
                      className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 cursor-pointer"
                      title="Phát âm"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      onClick={() => toggleStarred(activeCard.id)}
                      className="p-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-400 cursor-pointer"
                    >
                      <Star
                        size={16}
                        className={
                          starredIds.has(activeCard.id)
                            ? "fill-amber-400 text-amber-500"
                            : ""
                        }
                      />
                    </button>
                    <button
                      onClick={() => toggleLearned(activeCard.id)}
                      className={`p-2 rounded-xl cursor-pointer ${
                        learnedIds.has(activeCard.id)
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                          : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <CheckCircle2 size={16} />
                    </button>
                  </div>
                </div>

                {!isFlipped ? (
                  <div className="py-10 text-center space-y-3">
                    <p className="text-3xl sm:text-5xl font-black text-indigo-950 dark:text-white tracking-tight">
                      {activeCard.word}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 pt-4">
                      <RotateCw size={13} /> Chạm để xem cách đọc, nghĩa & ví dụ
                    </p>
                  </div>
                ) : (
                  <div className="py-4 space-y-3">
                    <div className="text-center border-b border-slate-100 dark:border-slate-800 pb-3">
                      <p className="text-2xl font-black text-indigo-950 dark:text-white">
                        {activeCard.word}
                      </p>
                      {activeCard.reading && (
                        <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                          {activeCard.reading}
                        </p>
                      )}
                      <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-2">
                        {activeCard.meaning}
                      </p>
                      {activeCard.transitivity && (
                        <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
                          {activeCard.transitivity}
                        </span>
                      )}
                    </div>

                    {activeCard.pair && (
                      <div className="text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl px-3 py-2 text-amber-900 dark:text-amber-200 flex items-center gap-2">
                        <ArrowLeftRight size={14} className="shrink-0" />
                        <span>{activeCard.pair}</span>
                      </div>
                    )}

                    {activeCard.examples && activeCard.examples.length > 0 && (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {activeCard.examples.slice(0, 2).map((ex, i) => (
                          <div
                            key={i}
                            className="bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3 py-2 text-xs"
                          >
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {ex.jp}
                            </p>
                            {ex.vi && (
                              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                                → {ex.vi}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
                  {activeCard.source || "Tổng hợp N5–N4–N3"}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex((i) =>
                      i > 0 ? i - 1 : filteredItems.length - 1
                    );
                  }}
                  className="flex-1 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-2"
                >
                  <ChevronLeft size={16} /> Thẻ trước
                </button>
                <button
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex((i) =>
                      i + 1 < filteredItems.length ? i + 1 : 0
                    );
                  }}
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-bold text-sm text-white cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                >
                  Thẻ tiếp <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================= QUIZ VIEW ================= */}
      {subMode === "quiz" && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setQuizType("meaning")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  quizType === "meaning"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Chọn Nghĩa Việt
              </button>
              <button
                onClick={() => setQuizType("reading")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  quizType === "reading"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Chọn Cách Đọc
              </button>
            </div>
            <button
              onClick={() => buildQuiz(filteredItems, quizType)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={13} /> Đề mới
            </button>
          </div>

          {quizItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
              Cần tối thiểu 4 từ vựng phù hợp trong bộ lọc để tạo bài trắc nghiệm.
            </div>
          ) : quizDone ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Hoàn thành bài kiểm tra
              </p>
              <p className="text-4xl font-black text-slate-900 dark:text-white">
                {quizScore} / {quizItems.length}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Đạt {Math.round((quizScore / quizItems.length) * 100)}% độ chính xác
              </p>
              <button
                onClick={() => buildQuiz(filteredItems, quizType)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer inline-flex items-center gap-2"
              >
                <RotateCcw size={15} /> Làm đề khác
              </button>
            </div>
          ) : (
            (() => {
              const current = quizItems[quizIdx];
              return (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>
                      Câu {quizIdx + 1} / {quizItems.length}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Điểm: {quizScore}
                    </span>
                  </div>

                  <div className="text-center py-4 space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${levelBadgeClass(
                          current.item.level
                        )}`}
                      >
                        {current.item.level}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {current.item.category}
                      </span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <p className="text-3xl font-black text-indigo-950 dark:text-white">
                        {current.item.word}
                      </p>
                      <button
                        onClick={() =>
                          speakJapanese(
                            current.item.reading || current.item.word
                          )
                        }
                        className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 cursor-pointer"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                    {quizType === "meaning" && current.item.reading && (
                      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        {current.item.reading}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {current.options.map((opt, idx) => {
                      const isPicked = quizSelected === idx;
                      const isCorrect = idx === current.correctIndex;
                      let btnClass =
                        "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100";
                      if (quizSelected !== null) {
                        if (isCorrect) {
                          btnClass =
                            "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold";
                        } else if (isPicked) {
                          btnClass =
                            "bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200";
                        } else {
                          btnClass =
                            "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60";
                        }
                      }
                      return (
                        <button
                          key={idx}
                          disabled={quizSelected !== null}
                          onClick={() => {
                            setQuizSelected(idx);
                            if (idx === current.correctIndex) {
                              setQuizScore((s) => s + 1);
                            }
                          }}
                          className={`w-full text-left px-4 py-3 rounded-2xl border text-sm transition-all cursor-pointer ${btnClass}`}
                        >
                          <span className="font-bold mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSelected !== null && (
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3 space-y-1">
                        <p className="font-bold">
                          {current.item.word}
                          {current.item.reading ? ` (${current.item.reading})` : ""} —{" "}
                          {current.item.meaning}
                        </p>
                        {current.item.examples?.[0] && (
                          <p className="text-slate-500 dark:text-slate-400">
                            VD: {current.item.examples[0].jp}
                            {current.item.examples[0].vi
                              ? ` → ${current.item.examples[0].vi}`
                              : ""}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          if (quizIdx + 1 < quizItems.length) {
                            setQuizIdx((i) => i + 1);
                            setQuizSelected(null);
                          } else {
                            setQuizDone(true);
                          }
                        }}
                        className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
                      >
                        {quizIdx + 1 < quizItems.length
                          ? "Câu tiếp theo →"
                          : "Xem kết quả"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* Import / Export Modal for Sou Matome N3 */}
      <N3DataImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentItems={souMatomeItems}
        onMergeSuccess={handleMergeSuccess}
        onResetToDefault={handleResetToDefault}
        isCustomized={souMatomeItems.length !== tuVungN3SouMatomeData.length}
      />
    </div>
  );
}
