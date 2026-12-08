import React, { useCallback, useEffect, useState } from "react";
import Markdown from "react-markdown";
import {
  BookOpen,
  Check,
  Copy,
  Globe,
  HelpCircle,
  Loader2,
  LogIn,
  Search,
  Sparkles,
} from "lucide-react";
import type { SearchGroundingResult } from "../../types";
import { getErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../auth/AuthContext";
import { AiSearchSources } from "./AiSearchSources";

interface AiSearchLookupProps {
  initialQuery?: string;
  initialWord?: string;
  onClearInitial?: () => void;
}

const PRESET_QUERIES = [
  "Phân biệt mẫu câu ~てから và ~たから trong bài thi JLPT N4",
  "Cách dùng và ngữ cảnh thực tế của 気にする (kinisuru) vs 気づく (kidzuku)",
  "Tổng hợp các cặp Tự động từ (自動詞) và Tha động từ (他動詞) N4 hay gặp",
  "Cách chia và sử dụng Thể bị động (受身形) & Thể sai khiến (使役形)",
  "Ý nghĩa và lưu ý khi dùng kính ngữ N4: お/ご...になります",
];

export function AiSearchLookup({
  initialQuery,
  initialWord,
  onClearInitial,
}: AiSearchLookupProps) {
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const [query, setQuery] = useState(initialQuery || initialWord || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchGroundingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const executeSearch = useCallback(
    async (searchTerm: string) => {
      if (!searchTerm.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const token = await getIdToken();
        if (!token) {
          setError("Vui lòng đăng nhập Google để sử dụng tính năng Tra cứu AI.");
          setLoading(false);
          return;
        }

        const res = await fetch("/api/ai/search-lookup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ query: searchTerm }),
        });
        const data = (await res.json()) as SearchGroundingResult & { error?: string };
        if (!res.ok) {
          if (res.status === 401) {
            throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          }
          throw new Error(data.error || "Không thể thực hiện tra cứu.");
        }
        setResult(data);
      } catch (err: unknown) {
        console.error("Lỗi tìm kiếm:", err);
        setError(getErrorMessage(err, "Đã xảy ra lỗi khi kết nối với máy chủ AI."));
      } finally {
        setLoading(false);
      }
    },
    [getIdToken]
  );

  useEffect(() => {
    if (initialQuery || initialWord) {
      const q =
        initialQuery ||
        (initialWord ? `Giải thích chi tiết từ vựng / ngữ pháp N4: ${initialWord}` : "");
      setQuery(q);
      if (user) {
        executeSearch(q);
      }
    }
  }, [initialQuery, initialWord, user, executeSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onClearInitial) onClearInitial();
    executeSearch(query);
  };

  const handleCopy = () => {
    if (!result?.answer) return;
    navigator.clipboard.writeText(result.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-950 dark:bg-slate-900 rounded-2xl p-6 text-white border border-indigo-900 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-medium mb-2">
              <Sparkles size={14} aria-hidden="true" />
              <span>Google Search Grounding · Gemini 3.5 Flash</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Tra cứu &amp; Hỏi đáp Tiếng Nhật N4
            </h2>
            <p className="text-sm text-indigo-100/90 mt-1 max-w-2xl leading-relaxed">
              Giải thích ngữ nghĩa, mẫu câu và phân biệt điểm ngữ pháp dễ nhầm lẫn, đối chiếu từ nguồn web tiếng Nhật qua Google Search.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-indigo-100 shrink-0">
            <Globe size={15} aria-hidden="true" />
            <span>Dữ liệu web thực tế</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={17}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Nhập câu hỏi hoặc từ vựng cần tra cứu"
              placeholder="Nhập từ vựng, ngữ pháp, hoặc câu hỏi N4..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-400 border border-transparent dark:border-slate-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Đang tra cứu...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} aria-hidden="true" />
                <span>Tra cứu ngay</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-indigo-200 font-medium flex items-center gap-1">
            <HelpCircle size={14} aria-hidden="true" /> Gợi ý:
          </span>
          {PRESET_QUERIES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(preset);
                executeSearch(preset);
              }}
              className="text-xs bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 rounded-xl text-indigo-100 transition-colors text-left cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {!user && (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="text-sm text-indigo-950 dark:text-indigo-100">
            <strong className="font-semibold">Yêu cầu đăng nhập:</strong> Vui lòng đăng nhập Google để sử dụng tính năng Tra cứu AI.
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="min-h-[40px] px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <LogIn size={14} aria-hidden="true" />
            <span>Đăng nhập Google</span>
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-200 text-sm"
        >
          <strong>Lỗi:</strong> {error}
        </div>
      )}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3"
        >
          <Loader2
            size={28}
            className="animate-spin text-indigo-600 dark:text-indigo-400 mx-auto"
          />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Đang tra cứu Google Search...
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Đang tổng hợp giải thích ngữ pháp, ví dụ tự nhiên và nguồn web tiếng Nhật.
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-sm">
                <BookOpen size={17} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                <span>Kết quả phân tích</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Sao chép kết quả"
                className="min-h-[36px] text-xs text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-indigo-600 dark:text-indigo-400" />
                    <span className="font-semibold">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} aria-hidden="true" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed text-sm sm:text-base space-y-4">
                <Markdown>{result.answer}</Markdown>
              </div>
            </div>
          </div>

          <AiSearchSources sources={result.sources || []} />
        </div>
      )}
    </div>
  );
}
