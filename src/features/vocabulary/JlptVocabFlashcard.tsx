import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { JlptVocabItem } from "../../data/tongHopLoader";
import { useFlashcardDeck } from "../../hooks/useFlashcardDeck";
import { getJlptLevelBadgeClass } from "../../utils/levelBadge";

interface JlptVocabFlashcardProps {
  items: readonly JlptVocabItem[];
  starredIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
  onToggleStarred: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onSpeak: (text: string) => void;
}

export function JlptVocabFlashcard({
  items,
  starredIds,
  learnedIds,
  onToggleStarred,
  onToggleLearned,
  onSpeak,
}: JlptVocabFlashcardProps) {
  const [autoPlayAudio, setAutoPlayAudio] = useState(false);
  const {
    cardIndex,
    currentItem: activeCard,
    isFlipped,
    isShuffled,
    setIsShuffled,
    flip,
    next,
    prev,
  } = useFlashcardDeck(items);

  useEffect(() => {
    if (autoPlayAudio && activeCard) {
      onSpeak(activeCard.reading || activeCard.word);
    }
  }, [cardIndex, autoPlayAudio, activeCard, onSpeak]);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {!activeCard ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          Không có thẻ từ vựng nào trong bộ lọc hiện tại.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Thẻ {cardIndex + 1} / {items.length.toLocaleString("vi-VN")}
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
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={`Thẻ từ vựng ${activeCard.word}. Nhấn Enter hoặc Space để lật thẻ.`}
            onClick={flip}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                flip();
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                next();
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                prev();
              }
            }}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 min-h-[320px] flex flex-col justify-between cursor-pointer select-none transition-colors hover:border-indigo-400 dark:hover:border-indigo-600"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center flex-wrap gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${getJlptLevelBadgeClass(
                    activeCard.level
                  )}`}
                >
                  {activeCard.level}
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  · {activeCard.category}
                </span>
                {activeCard.souMatome && (
                  <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    · Sou Matome: {activeCard.souMatome.topic}
                  </span>
                )}
                {activeCard.verbGroup && (
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    · {activeCard.verbGroup}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => onSpeak(activeCard.reading || activeCard.word)}
                  aria-label={`Phát âm ${activeCard.word}`}
                  className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 cursor-pointer"
                >
                  <Volume2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleStarred(activeCard.id)}
                  aria-pressed={starredIds.has(activeCard.id)}
                  aria-label={starredIds.has(activeCard.id) ? `Bỏ lưu ${activeCard.word}` : `Lưu ${activeCard.word}`}
                  className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  <Star
                    size={16}
                    className={starredIds.has(activeCard.id) ? "fill-indigo-500 text-indigo-600 dark:text-indigo-400" : ""}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLearned(activeCard.id)}
                  aria-pressed={learnedIds.has(activeCard.id)}
                  aria-label={learnedIds.has(activeCard.id) ? `Bỏ đánh dấu thuộc ${activeCard.word}` : `Đánh dấu thuộc ${activeCard.word}`}
                  className={`p-2 rounded-xl cursor-pointer ${
                    learnedIds.has(activeCard.id)
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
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
                      <div key={i} className="bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3 py-2 text-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{ex.jp}</p>
                        {ex.vi && <p className="text-slate-500 dark:text-slate-400 mt-0.5">→ {ex.vi}</p>}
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
              onClick={prev}
              className="flex-1 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-center gap-2"
            >
              <ChevronLeft size={16} /> Thẻ trước
            </button>
            <button
              onClick={next}
              className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-bold text-sm text-white cursor-pointer flex items-center justify-center gap-2 shadow-xs"
            >
              Thẻ tiếp <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
