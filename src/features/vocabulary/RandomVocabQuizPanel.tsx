import { CheckCircle2, RotateCcw, Sparkles, Trophy, XCircle } from "lucide-react";
import type { VocabularyItem } from "../../data/vocabulary";

interface RandomVocabQuizPanelProps {
  currentQuestion: VocabularyItem | null;
  options: string[];
  selectedAnswer: string | null;
  score: number;
  totalQuestions: number;
  onSelectAnswer: (option: string) => void;
  onFinishRound: () => void;
  onLookupWord: (word: string) => void;
}

export function RandomVocabQuizPanel({
  currentQuestion,
  options,
  selectedAnswer,
  score,
  totalQuestions,
  onSelectAnswer,
  onFinishRound,
  onLookupWord,
}: RandomVocabQuizPanelProps) {
  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Trophy size={20} />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold">Kết quả hiện tại</div>
            <div className="text-base font-extrabold text-indigo-950 dark:text-white">
              {score} / {totalQuestions} câu đúng (
              {totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0}%)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {totalQuestions > 0 && (
            <button
              onClick={onFinishRound}
              className="text-xs bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 font-semibold px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Lưu &amp; Bắt đầu lại</span>
            </button>
          )}
        </div>
      </div>

      {currentQuestion ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-800 text-center min-h-[260px] flex flex-col items-center justify-center relative">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Chọn nghĩa đúng của từ vựng:
          </div>

          <div className="text-5xl font-extrabold text-indigo-950 dark:text-white mb-2">
            {currentQuestion.word}
          </div>

          {currentQuestion.hanViet && (
            <div className="text-sm text-slate-500 dark:text-slate-400 font-semibold mb-3">
              Hán Việt: {currentQuestion.hanViet}
            </div>
          )}

          <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 py-2 px-4 rounded-xl inline-block max-w-md font-sans">
            {currentQuestion.example}
          </div>

          <div className="mt-4">
            <button
              onClick={() => onLookupWord(currentQuestion.word)}
              className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 px-3 py-1 rounded-full transition-colors cursor-pointer"
            >
              <Sparkles size={12} className="text-amber-500" />
              <span>Tra cứu chi tiết từ này với Google Search</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 min-h-[260px] flex flex-col items-center justify-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Không đủ từ vựng để tạo bài trắc nghiệm.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((option, idx) => {
          let btnClass =
            "bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40";

          if (selectedAnswer && currentQuestion) {
            if (option === currentQuestion.meaning) {
              btnClass =
                "bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 text-emerald-800 dark:text-emerald-200";
            } else if (option === selectedAnswer) {
              btnClass =
                "bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-500 text-rose-800 dark:text-rose-200";
            } else {
              btnClass =
                "bg-slate-50 dark:bg-slate-800/40 border-2 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-60";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => onSelectAnswer(option)}
              disabled={!!selectedAnswer}
              className={`p-4 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center justify-between text-left cursor-pointer min-h-[58px] ${btnClass}`}
            >
              <span>{option}</span>
              {selectedAnswer && currentQuestion && option === currentQuestion.meaning && (
                <CheckCircle2
                  size={18}
                  className="text-emerald-600 dark:text-emerald-400 shrink-0 ml-2"
                />
              )}
              {selectedAnswer &&
                currentQuestion &&
                option === selectedAnswer &&
                option !== currentQuestion.meaning && (
                  <XCircle size={18} className="text-rose-500 dark:text-rose-400 shrink-0 ml-2" />
                )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
