import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import { JlptVocabItem } from "../../data/tongHopLoader";
import {
  buildMultipleChoiceQuestions,
  GeneratedMcqQuestion,
} from "../../hooks/useQuizGenerator";
import { getJlptLevelBadgeClass } from "../../utils/levelBadge";

interface JlptVocabQuizProps {
  items: readonly JlptVocabItem[];
  onSpeak: (text: string) => void;
}

export function JlptVocabQuiz({ items, onSpeak }: JlptVocabQuizProps) {
  const [quizType, setQuizType] = useState<"meaning" | "reading">("meaning");
  const [quizItems, setQuizItems] = useState<GeneratedMcqQuestion<JlptVocabItem>[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const buildQuiz = useCallback(
    (pool: readonly JlptVocabItem[], mode: "meaning" | "reading") => {
      const validPool =
        mode === "reading"
          ? pool.filter((x) => x.reading && x.reading !== x.word)
          : pool.filter((x) => x.meaning);

      const questions = buildMultipleChoiceQuestions(validPool, {
        getId: (x) => x.id,
        getAnswer: (x) => (mode === "reading" ? x.reading : x.meaning),
        limit: 15,
      });

      setQuizItems(questions);
      setQuizIdx(0);
      setQuizSelected(null);
      setQuizScore(0);
      setQuizDone(false);
    },
    []
  );

  useEffect(() => {
    buildQuiz(items, quizType);
  }, [items, quizType, buildQuiz]);

  const current = quizItems[quizIdx];

  return (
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
          onClick={() => buildQuiz(items, quizType)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={13} /> Đề mới
        </button>
      </div>

      {quizItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          Cần tối thiểu 4 từ vựng phù hợp trong bộ lọc để tạo bài trắc nghiệm.
        </div>
      ) : quizDone || !current ? (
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
            onClick={() => buildQuiz(items, quizType)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer inline-flex items-center gap-2"
          >
            <RotateCcw size={15} /> Làm đề khác
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>
              Câu {quizIdx + 1} / {quizItems.length}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">Điểm: {quizScore}</span>
          </div>

          <div className="text-center py-4 space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getJlptLevelBadgeClass(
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
                onClick={() => onSpeak(current.item.reading || current.item.word)}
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
                  <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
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
                  {current.item.reading ? ` (${current.item.reading})` : ""} — {current.item.meaning}
                </p>
                {current.item.examples?.[0] && (
                  <p className="text-slate-500 dark:text-slate-400">
                    VD: {current.item.examples[0].jp}
                    {current.item.examples[0].vi ? ` → ${current.item.examples[0].vi}` : ""}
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
                {quizIdx + 1 < quizItems.length ? "Câu tiếp theo →" : "Xem kết quả"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
