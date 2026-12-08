import React, { useState, useEffect, useMemo, useDeferredValue } from "react";
import {
  BookOpen,
  Sparkles,
  Search,
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  X,
  Volume2,
  Star,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  List,
  RotateCw,
  GitCompare,
} from "lucide-react";
import { GrammarItem, grammarComparison } from "../data/grammar";
import {
  loadTongHopGrammar,
  JlptGrammarItem,
  JlptLevel,
} from "../data/tongHopLoader";

interface GrammarViewProps {
  data: GrammarItem[];
  onLookupGrammar: (structure: string) => void;
}

const GRAMMAR_PAGE_SIZE = 30;

export function GrammarView({ data, onLookupGrammar }: GrammarViewProps) {
  const [subTab, setSubTab] = useState<"jlpt" | "all" | "de30" | "compare">("jlpt");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);

  // N5-N4-N3 comprehensive grammar state
  const [jlptGrammar, setJlptGrammar] = useState<JlptGrammarItem[]>([]);
  const [jlptLoading, setJlptLoading] = useState(true);
  const [jlptError, setJlptError] = useState<string | null>(null);
  const [jlptLevel, setJlptLevel] = useState<JlptLevel | "all">("all");
  const [jlptStatus, setJlptStatus] = useState<"all" | "starred" | "mastered" | "unmastered">("all");
  const [jlptViewMode, setJlptViewMode] = useState<"list" | "flashcard">("list");
  const [jlptPage, setJlptPage] = useState(1);
  const [expandedDetailIds, setExpandedDetailIds] = useState<Set<string>>(new Set());

  // Flashcard state for JLPT grammar
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // LocalStorage progress for 671 grammar points
  const [learnedGrammarIds, setLearnedGrammarIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("jlpt_tonghop_grammar_learned");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [starredGrammarIds, setStarredGrammarIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("jlpt_tonghop_grammar_starred");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "jlpt_tonghop_grammar_learned",
        JSON.stringify(Array.from(learnedGrammarIds))
      );
    } catch {}
  }, [learnedGrammarIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "jlpt_tonghop_grammar_starred",
        JSON.stringify(Array.from(starredGrammarIds))
      );
    } catch {}
  }, [starredGrammarIds]);

  useEffect(() => {
    let active = true;
    setJlptLoading(true);
    loadTongHopGrammar()
      .then((res) => {
        if (!active) return;
        setJlptGrammar(res);
        setJlptLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setJlptError(err instanceof Error ? err.message : "Lỗi tải dữ liệu ngữ pháp");
        setJlptLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakJapanese = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const toggleLearned = (id: string) => {
    setLearnedGrammarIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleStarred = (id: string) => {
    setStarredGrammarIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpandDetail = (id: string) => {
    setExpandedDetailIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const levelCounts = useMemo(() => {
    const counts = { all: jlptGrammar.length, N5: 0, N4: 0, N3: 0 };
    for (const item of jlptGrammar) {
      counts[item.level]++;
    }
    return counts;
  }, [jlptGrammar]);

  const filteredJlptGrammar = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return jlptGrammar.filter((item) => {
      if (jlptLevel !== "all" && item.level !== jlptLevel) return false;
      if (jlptStatus === "starred" && !starredGrammarIds.has(item.id)) return false;
      if (jlptStatus === "mastered" && !learnedGrammarIds.has(item.id)) return false;
      if (jlptStatus === "unmastered" && learnedGrammarIds.has(item.id)) return false;
      if (!q) return true;
      return (
        item.pattern.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.structure?.toLowerCase().includes(q) ?? false) ||
        (item.explanation?.toLowerCase().includes(q) ?? false) ||
        (item.usage?.toLowerCase().includes(q) ?? false) ||
        (item.mistakes?.toLowerCase().includes(q) ?? false) ||
        (item.notes?.toLowerCase().includes(q) ?? false) ||
        (item.lesson?.toLowerCase().includes(q) ?? false) ||
        item.examples.some(
          (ex) =>
            ex.jp.toLowerCase().includes(q) ||
            (ex.vi?.toLowerCase().includes(q) ?? false)
        )
      );
    });
  }, [jlptGrammar, jlptLevel, jlptStatus, deferredSearch, starredGrammarIds, learnedGrammarIds]);

  useEffect(() => {
    setJlptPage(1);
    setCardIdx(0);
    setCardFlipped(false);
  }, [jlptLevel, jlptStatus, deferredSearch]);

  const jlptTotalPages = Math.max(1, Math.ceil(filteredJlptGrammar.length / GRAMMAR_PAGE_SIZE));
  const safeJlptPage = Math.min(jlptPage, jlptTotalPages);
  const jlptPageItems = useMemo(() => {
    const start = (safeJlptPage - 1) * GRAMMAR_PAGE_SIZE;
    return filteredJlptGrammar.slice(start, start + GRAMMAR_PAGE_SIZE);
  }, [filteredJlptGrammar, safeJlptPage]);

  const de30ItemsCount = data.filter((item) => item.id >= 31 && item.id <= 44).length;

  const displayData = data.filter((item) => {
    if (subTab === "de30" && (item.id < 31 || item.id > 44)) {
      return false;
    }
    const query = searchQuery.toLowerCase();
    return (
      item.structure.toLowerCase().includes(query) ||
      item.meaning.toLowerCase().includes(query) ||
      (item.formula && item.formula.toLowerCase().includes(query)) ||
      item.notes.toLowerCase().includes(query)
    );
  });

  const levelBadgeClass = (lvl: JlptLevel) => {
    if (lvl === "N5")
      return "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    if (lvl === "N4")
      return "bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    return "bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800";
  };

  return (
    <div className="space-y-4">
      {/* Sub-tab navigation */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setSubTab("jlpt")}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              subTab === "jlpt"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800"
            }`}
          >
            <BookOpen size={15} />
            <span>Tổng hợp N5–N4–N3 ({jlptGrammar.length || 671})</span>
          </button>

          <button
            onClick={() => setSubTab("all")}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              subTab === "all"
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen size={15} />
            <span>Trọng tâm N4 ({data.length})</span>
          </button>

          <button
            onClick={() => setSubTab("de30")}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              subTab === "de30"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800"
            }`}
          >
            <Sparkles size={15} className={subTab === "de30" ? "text-amber-300" : "text-emerald-600 dark:text-emerald-400"} />
            <span>Đề 30 ({de30ItemsCount})</span>
          </button>

          <button
            onClick={() => setSubTab("compare")}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
              subTab === "compare"
                ? "bg-amber-500 text-white shadow-xs"
                : "text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100/80 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800"
            }`}
          >
            <Sparkles size={15} />
            <span>Chuyên đề so sánh</span>
          </button>
        </div>

        {subTab !== "compare" && (
          <div className="relative flex-1 lg:max-w-xs">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              size={16}
            />
            <input
              type="text"
              placeholder="Tìm mẫu câu, nghĩa, giải thích, ví dụ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>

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
              {/* Filter Bar */}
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
                    onChange={(e) => setJlptStatus(e.target.value as typeof jlptStatus)}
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
                <div className="space-y-3">
                  {jlptTotalPages > 1 && (
                    <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Trang {safeJlptPage}/{jlptTotalPages} ({filteredJlptGrammar.length} điểm ngữ pháp)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={safeJlptPage <= 1}
                          onClick={() => setJlptPage((p) => Math.max(1, p - 1))}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer flex items-center gap-1 font-semibold"
                        >
                          <ChevronLeft size={14} /> Trước
                        </button>
                        <button
                          disabled={safeJlptPage >= jlptTotalPages}
                          onClick={() => setJlptPage((p) => Math.min(jlptTotalPages, p + 1))}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer flex items-center gap-1 font-semibold"
                        >
                          Sau <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  {jlptPageItems.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      Không tìm thấy điểm ngữ pháp phù hợp.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {jlptPageItems.map((item) => {
                        const isStarred = starredGrammarIds.has(item.id);
                        const isLearned = learnedGrammarIds.has(item.id);
                        const isDetailOpen = expandedDetailIds.has(item.id);
                        const hasExtraDetails = Boolean(
                          item.usage || item.mistakes || item.notes || item.comparison || item.mnemonic
                        );

                        return (
                          <div
                            key={item.id}
                            className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 transition-all ${
                              isLearned
                                ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/15 dark:bg-emerald-950/10"
                                : "border-slate-200 dark:border-slate-800"
                            }`}
                          >
                            {/* Top Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div className="space-y-1.5">
                                <div className="flex items-center flex-wrap gap-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${levelBadgeClass(
                                      item.level
                                    )}`}
                                  >
                                    {item.level} #{item.number}
                                  </span>
                                  {item.lesson && (
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                      {item.lesson}
                                    </span>
                                  )}
                                  {item.aiDraftFields && (
                                    <span
                                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60"
                                      title={`Phần nháp AI chưa duyệt: ${item.aiDraftFields}`}
                                    >
                                      Nháp AI: {item.aiDraftFields}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-base sm:text-lg font-black text-indigo-950 dark:text-indigo-200">
                                  {item.pattern}
                                </h3>
                                {item.structure && (
                                  <div className="inline-block text-xs font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                                    {item.structure}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 self-start shrink-0">
                                <button
                                  onClick={() => toggleStarred(item.id)}
                                  className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-300 dark:text-slate-600 hover:text-amber-500 cursor-pointer"
                                  title="Lưu điểm ngữ pháp"
                                >
                                  <Star
                                    size={16}
                                    className={isStarred ? "fill-amber-400 text-amber-500" : ""}
                                  />
                                </button>
                                <button
                                  onClick={() => toggleLearned(item.id)}
                                  className={`p-1.5 rounded-lg cursor-pointer ${
                                    isLearned
                                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                                      : "text-slate-300 dark:text-slate-600 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  }`}
                                  title="Đánh dấu đã thuộc"
                                >
                                  <CheckCircle2 size={16} />
                                </button>
                                <button
                                  onClick={() =>
                                    onLookupGrammar(`Giải thích ngữ pháp ${item.level}: ${item.pattern}`)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                                >
                                  <Sparkles size={12} className="text-amber-500" />
                                  <span>Hỏi AI</span>
                                </button>
                              </div>
                            </div>

                            {/* Meaning & Explanation */}
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {item.meaning}
                              </p>
                              {item.explanation && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                  {item.explanation}
                                </p>
                              )}
                            </div>

                            {/* Examples */}
                            {item.examples.length > 0 && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {item.examples.map((ex, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs space-y-0.5"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                                        {idx + 1}. {ex.jp}
                                      </span>
                                      <button
                                        onClick={() => speakJapanese(ex.jp)}
                                        className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 mt-0.5 cursor-pointer"
                                        title="Phát âm câu ví dụ"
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
                              </div>
                            )}

                            {/* Expandable Detailed Guidance */}
                            {hasExtraDetails && (
                              <div className="pt-1">
                                <button
                                  onClick={() => toggleExpandDetail(item.id)}
                                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  {isDetailOpen ? (
                                    <>
                                      <ChevronUp size={14} /> Ẩn chi tiết (cách dùng, lỗi sai, so sánh, mẹo nhớ)
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown size={14} /> Xem chi tiết (cách dùng, lỗi hay sai, so sánh, mẹo nhớ)
                                    </>
                                  )}
                                </button>

                                {isDetailOpen && (
                                  <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                                    {item.usage && (
                                      <div className="bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-900/50 rounded-xl p-3 space-y-1">
                                        <p className="font-bold text-sky-900 dark:text-sky-300">
                                          Cách dùng
                                        </p>
                                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                                          {item.usage}
                                        </p>
                                      </div>
                                    )}
                                    {item.mistakes && (
                                      <div className="bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/50 rounded-xl p-3 space-y-1">
                                        <p className="font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1">
                                          <AlertTriangle size={13} /> Lỗi hay sai
                                        </p>
                                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                                          {item.mistakes}
                                        </p>
                                      </div>
                                    )}
                                    {item.comparison && (
                                      <div className="bg-purple-50/70 dark:bg-purple-950/25 border border-purple-200/70 dark:border-purple-900/50 rounded-xl p-3 space-y-1">
                                        <p className="font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1">
                                          <GitCompare size={13} /> So sánh mẫu gần nghĩa
                                        </p>
                                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                                          {item.comparison}
                                        </p>
                                      </div>
                                    )}
                                    {item.notes && (
                                      <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl p-3 space-y-1">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">
                                          Lưu ý khi dùng
                                        </p>
                                        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                                          {item.notes}
                                        </p>
                                      </div>
                                    )}
                                    {item.mnemonic && (
                                      <div className="md:col-span-2 bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 rounded-xl p-3 space-y-1">
                                        <p className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                                          <Lightbulb size={13} /> Mẹo nhớ
                                        </p>
                                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                                          {item.mnemonic}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {item.source && (
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                                Nguồn: {item.source}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {jlptTotalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        disabled={safeJlptPage <= 1}
                        onClick={() => {
                          setJlptPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer flex items-center gap-1"
                      >
                        <ChevronLeft size={14} /> Trang trước
                      </button>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-2">
                        {safeJlptPage} / {jlptTotalPages}
                      </span>
                      <button
                        disabled={safeJlptPage >= jlptTotalPages}
                        onClick={() => {
                          setJlptPage((p) => Math.min(jlptTotalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer flex items-center gap-1"
                      >
                        Trang sau <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Grammar Flashcard View */
                <div className="max-w-2xl mx-auto space-y-4">
                  {filteredJlptGrammar.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
                      Không có thẻ ngữ pháp nào phù hợp.
                    </div>
                  ) : (
                    (() => {
                      const card = filteredJlptGrammar[cardIdx] || filteredJlptGrammar[0];
                      return (
                        <>
                          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                            <span>
                              Mẫu {cardIdx + 1} / {filteredJlptGrammar.length}
                            </span>
                            <span>
                              {card.level} {card.lesson ? `• ${card.lesson}` : ""}
                            </span>
                          </div>

                          <div
                            onClick={() => setCardFlipped((f) => !f)}
                            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md p-6 sm:p-8 min-h-[320px] flex flex-col justify-between cursor-pointer select-none"
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${levelBadgeClass(
                                  card.level
                                )}`}
                              >
                                {card.level} #{card.number}
                              </span>
                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={() => toggleStarred(card.id)}
                                  className="p-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-400 cursor-pointer"
                                >
                                  <Star
                                    size={16}
                                    className={
                                      starredGrammarIds.has(card.id)
                                        ? "fill-amber-400 text-amber-500"
                                        : ""
                                    }
                                  />
                                </button>
                                <button
                                  onClick={() => toggleLearned(card.id)}
                                  className={`p-2 rounded-xl cursor-pointer ${
                                    learnedGrammarIds.has(card.id)
                                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                                      : "text-slate-400"
                                  }`}
                                >
                                  <CheckCircle2 size={16} />
                                </button>
                              </div>
                            </div>

                            {!cardFlipped ? (
                              <div className="py-10 text-center space-y-3">
                                <p className="text-2xl sm:text-3xl font-black text-indigo-950 dark:text-white">
                                  {card.pattern}
                                </p>
                                {card.structure && (
                                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                                    {card.structure}
                                  </p>
                                )}
                                <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5 pt-4">
                                  <RotateCw size={13} /> Chạm để xem nghĩa & ví dụ
                                </p>
                              </div>
                            ) : (
                              <div className="py-3 space-y-3">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                                  <p className="text-lg font-black text-indigo-950 dark:text-white">
                                    {card.pattern}
                                  </p>
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                                    {card.meaning}
                                  </p>
                                  {card.explanation && (
                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                                      {card.explanation}
                                    </p>
                                  )}
                                </div>
                                {card.examples.slice(0, 2).map((ex, i) => (
                                  <div
                                    key={i}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      speakJapanese(ex.jp);
                                    }}
                                    className="bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3 py-2 text-xs space-y-0.5"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {ex.jp}
                                      </span>
                                      <Volume2 size={13} className="text-indigo-500 shrink-0 mt-0.5" />
                                    </div>
                                    {ex.vi && (
                                      <p className="text-slate-500 dark:text-slate-400">
                                        → {ex.vi}
                                      </p>
                                    )}
                                  </div>
                                ))}
                                {card.mistakes && (
                                  <p className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 rounded-xl px-3 py-2">
                                    ⚠ {card.mistakes}
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="text-[11px] text-slate-400 text-center">
                              {card.source || "Tổng hợp ngữ pháp N5–N4–N3"}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => {
                                setCardFlipped(false);
                                setCardIdx((i) =>
                                  i > 0 ? i - 1 : filteredJlptGrammar.length - 1
                                );
                              }}
                              className="flex-1 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
                            >
                              <ChevronLeft size={16} /> Mẫu trước
                            </button>
                            <button
                              onClick={() => {
                                setCardFlipped(false);
                                setCardIdx((i) =>
                                  i + 1 < filteredJlptGrammar.length ? i + 1 : 0
                                );
                              }}
                              className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
                            >
                              Mẫu tiếp <ChevronRight size={16} />
                            </button>
                          </div>
                        </>
                      );
                    })()
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : subTab === "all" || subTab === "de30" ? (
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
                    Tổng hợp 14 cấu trúc ngữ pháp then chốt được trích xuất trực tiếp từ 20 câu đề thi kèm công thức và bài tập ví dụ.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Quick jump callout */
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
                onClick={() => setSubTab("compare")}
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
              {displayData.length > 0 ? (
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
                    {displayData.map((item, index) => (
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
                    onClick={() => setSearchQuery("")}
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 text-xs font-semibold"
                  >
                    Xóa tìm kiếm
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Detailed comparison tab */
        <div className="space-y-6">
          {/* Section 1: Quick table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-amber-400" />
                <h3 className="font-bold text-sm sm:text-base tracking-tight">
                  ⭐ Bảng phân biệt nhanh: から vs たら vs てから vs たから
                </h3>
              </div>
              <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700">
                Trọng tâm N4
              </span>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {grammarComparison.summaryTable.map((item, idx) => {
                  const colors = [
                    "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200",
                    "border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200",
                    "border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200",
                    "border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200",
                  ];
                  const badgeColors = [
                    "bg-emerald-600 text-white",
                    "bg-sky-600 text-white",
                    "bg-amber-600 text-white",
                    "bg-indigo-600 text-white",
                  ];
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border ${colors[idx % colors.length]} flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-extrabold text-base">
                            {item.pattern}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${badgeColors[idx % badgeColors.length]}`}
                          >
                            {item.tip.split(" ")[0]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mb-2">
                          {item.meaning}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold">
                        👉 Nhớ:{" "}
                        <span className="underline decoration-dotted">
                          {item.tip}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 2: 4-sentence comparison */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <span className="text-orange-500">🔥</span> So sánh 4 câu cùng ngữ cảnh (Thời tiết & Ra ngoài)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Cùng hành động "ra ngoài", nhưng thay đổi mẫu câu sẽ làm thay đổi hoàn toàn bản chất và logic của câu.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {grammarComparison.examplesComparison.map((ex, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200/70 dark:border-indigo-800/70">
                      {ex.pattern}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm mb-1 font-sans">
                    {ex.jp}
                  </div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    {ex.vi}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80 font-sans">
                    💡{" "}
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {ex.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Critical distinction (てから vs たから) */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 dark:from-indigo-950 dark:to-slate-950 text-white rounded-2xl shadow-sm p-5 sm:p-6 border border-indigo-800/40 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-amber-400 text-indigo-950 rounded-lg font-bold">
                ⚡
              </div>
              <h3 className="font-bold text-base sm:text-lg text-amber-300">
                {grammarComparison.keyPairComparison.title}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-4 rounded-xl">
                <div className="text-xs font-mono text-amber-300 font-semibold mb-1">
                  1. THỨ TỰ HÀNH ĐỘNG (てから)
                </div>
                <div className="text-base font-bold mb-1">
                  {grammarComparison.keyPairComparison.item1.jp}
                </div>
                <div className="text-xs text-slate-300 mb-2">
                  {grammarComparison.keyPairComparison.item1.vi}
                </div>
                <div className="text-xs bg-black/30 p-2 rounded text-emerald-300 font-medium">
                  👉 {grammarComparison.keyPairComparison.item1.explain}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-4 rounded-xl">
                <div className="text-xs font-mono text-sky-300 font-semibold mb-1">
                  2. NGUYÊN NHÂN / LÝ DO (たから)
                </div>
                <div className="text-base font-bold mb-1">
                  {grammarComparison.keyPairComparison.item2.jp}
                </div>
                <div className="text-xs text-slate-300 mb-2">
                  {grammarComparison.keyPairComparison.item2.vi}
                </div>
                <div className="text-xs bg-black/30 p-2 rounded text-sky-300 font-medium">
                  👉 {grammarComparison.keyPairComparison.item2.explain}
                </div>
              </div>
            </div>

            <div className="bg-amber-400/20 border border-amber-300/30 rounded-xl p-3 text-xs text-amber-100 font-medium">
              🚨 <strong>Lưu ý:</strong>{" "}
              {grammarComparison.keyPairComparison.takeaway}
            </div>
          </div>

          {/* Section 4: Mnemonic question checklist */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <HelpCircle size={18} className="text-indigo-600 dark:text-indigo-400" />
              🧠 Mẹo tự hỏi phản xạ nhanh khi làm bài trắc nghiệm / điền từ
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Mỗi khi nhìn thấy chỗ trống cần điền mẫu liên kết, hãy tự đặt 4 câu hỏi theo thứ tự:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {grammarComparison.tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  <span className="text-slate-700 dark:text-slate-300">{tip.q}</span>
                  <span className="font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
                    {tip.a}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
              <CheckCircle2
                size={18}
                className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              />
              <div>
                <strong>Lời khuyên khi ôn thi N4:</strong>{" "}
                {grammarComparison.advice}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
