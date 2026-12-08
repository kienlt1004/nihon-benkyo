import React, { useState } from "react";
import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react";
import type { VocabularyItem } from "../../data/vocabulary";
import { useAuth } from "../auth/AuthContext";
import { FlashcardSidebar } from "./FlashcardSidebar";

interface FlashcardViewProps {
  data: VocabularyItem[];
  selectedLesson: number | "all";
  onSelectLesson: (lesson: number | "all") => void;
  lessons: number[];
  onLookupWord: (word: string) => void;
}

export function FlashcardView({
  data,
  selectedLesson,
  onSelectLesson,
  lessons,
  onLookupWord,
}: FlashcardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const { starredWordIds, toggleStarWord, masteredWordIds, toggleMasteredWord } = useAuth();

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 min-h-[480px] flex flex-col items-center justify-center space-y-3">
        <p className="text-slate-600 dark:text-slate-400 text-sm">
          Không có từ vựng nào trong bài học này.
        </p>
        {selectedLesson !== "all" && (
          <button
            type="button"
            onClick={() => onSelectLesson("all")}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Xem tất cả bài
          </button>
        )}
      </div>
    );
  }

  const safeIndex = Math.min(currentIndex, data.length - 1);
  const currentWord = data[safeIndex];
  const wordId = String(currentWord.id);
  const isStarred = starredWordIds.includes(wordId);
  const isMastered = masteredWordIds.includes(wordId);

  const currentMasteredCount = data.filter((item) =>
    masteredWordIds.includes(String(item.id))
  ).length;
  const progressPercent = Math.round((currentMasteredCount / data.length) * 100);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % data.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + data.length) % data.length);
    }, 150);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(Math.floor(Math.random() * data.length));
    }, 150);
  };

  const handleSelectCard = (index: number) => {
    setIsFlipped(false);
    setCurrentIndex(index);
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setIsFlipped((prev) => !prev);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <select
              aria-label="Chọn bài học"
              value={selectedLesson === "all" ? "all" : String(selectedLesson)}
              onChange={(e) => {
                const val = e.target.value;
                setIsFlipped(false);
                setCurrentIndex(0);
                onSelectLesson(val === "all" ? "all" : Number(val));
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Tất cả bài</option>
              {lessons.map((lesson) => (
                <option key={lesson} value={lesson}>
                  {lesson === 35 ? "Đề 30 (Dora)" : `Bài ${lesson}`}
                </option>
              ))}
            </select>

            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              Thẻ {safeIndex + 1} / {data.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleStarWord(wordId)}
              aria-pressed={isStarred}
              aria-label={isStarred ? `Bỏ lưu từ ${currentWord.word}` : `Lưu từ ${currentWord.word}`}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isStarred
                  ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Star size={15} className={isStarred ? "fill-current" : ""} />
              <span>{isStarred ? "Đã lưu" : "Lưu từ"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMasteredWord(wordId)}
              aria-pressed={isMastered}
              aria-label={
                isMastered
                  ? `Bỏ đánh dấu đã thuộc ${currentWord.word}`
                  : `Đánh dấu đã thuộc ${currentWord.word}`
              }
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isMastered
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <CheckCircle size={15} aria-hidden="true" />
              <span>Đã thuộc</span>
            </button>
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={`Thẻ từ vựng ${currentWord.word}. Nhấn Enter hoặc Space để lật thẻ.`}
          onKeyDown={handleCardKeyDown}
          onClick={() => setIsFlipped((prev) => !prev)}
          className="w-full min-h-[360px] sm:min-h-[410px] aspect-[16/10] perspective-1000 cursor-pointer select-none rounded-3xl"
        >
          <div
            className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
              isFlipped ? "rotate-y-180" : ""
            }`}
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              className="absolute inset-0 w-full h-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between p-6 sm:p-8 backface-hidden"
              style={{ backfaceVisibility: "hidden" }}
            >
              <div className="w-full flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span>{currentWord.type}</span>
                <span>{currentWord.lesson === 35 ? "Đề 30" : `Bài ${currentWord.lesson}`}</span>
              </div>

              <div className="my-auto text-center">
                <div className="text-4xl sm:text-6xl font-bold text-slate-900 dark:text-white tracking-tight mb-3">
                  {currentWord.word}
                </div>
                <div className="text-slate-500 dark:text-slate-400 font-medium text-xs">
                  Chạm hoặc nhấn Enter / Space để lật thẻ
                </div>
              </div>

              <div className="w-full text-center text-xs text-slate-500 dark:text-slate-400">
                Dùng phím ← / → để chuyển thẻ
              </div>
            </div>

            <div
              className="absolute inset-0 w-full h-full bg-indigo-600 dark:bg-indigo-950 rounded-3xl border border-indigo-600 dark:border-indigo-800 flex flex-col items-center justify-between p-6 sm:p-8 backface-hidden rotate-y-180 text-white"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <div className="w-full flex justify-between items-center text-xs text-indigo-100">
                <span>Nghĩa &amp; Ví dụ</span>
                <span>{currentWord.lesson === 35 ? "Đề 30" : `Bài ${currentWord.lesson}`}</span>
              </div>

              <div className="my-auto text-center max-w-lg">
                <div className="text-2xl sm:text-4xl font-bold mb-1.5">{currentWord.meaning}</div>
                {currentWord.hanViet && (
                  <div className="text-sm sm:text-base text-indigo-100 mb-4 font-medium">
                    Hán Việt: {currentWord.hanViet}
                  </div>
                )}
                {currentWord.example && (
                  <div className="bg-indigo-700/70 dark:bg-indigo-900/70 rounded-2xl p-4 text-center border border-indigo-400/30">
                    <div className="text-indigo-100 text-xs mb-1 font-medium">Ví dụ:</div>
                    <div className="text-sm sm:text-base text-white font-medium">
                      {currentWord.example}
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full flex justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLookupWord(currentWord.word);
                  }}
                  className="min-h-[40px] px-4 py-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-white/25 transition-colors cursor-pointer"
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Hỏi AI Sensei</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Thẻ trước"
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Ngẫu nhiên</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Thẻ tiếp theo"
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <FlashcardSidebar
        data={data}
        safeIndex={safeIndex}
        currentMasteredCount={currentMasteredCount}
        progressPercent={progressPercent}
        starredWordIds={starredWordIds}
        masteredWordIds={masteredWordIds}
        onSelectCard={handleSelectCard}
      />
    </div>
  );
}
