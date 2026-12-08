import { useCallback, useEffect, useState } from "react";
import { Award, Check } from "lucide-react";
import {
  buildMultipleChoiceQuestions,
  GeneratedMcqQuestion,
} from "../../hooks/useQuizGenerator";
import { UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiQuizViewProps {
  filteredList: readonly UnifiedKanjiItem[];
  rawUnifiedItems: readonly UnifiedKanjiItem[];
}

export function KanjiQuizView({ filteredList, rawUnifiedItems }: KanjiQuizViewProps) {
  const [questions, setQuestions] = useState<GeneratedMcqQuestion<UnifiedKanjiItem>[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const startQuiz = useCallback(() => {
    const generated = buildMultipleChoiceQuestions(filteredList, {
      getId: (item) => item.id,
      getAnswer: (item) => item.hanViet,
      distractorPool: rawUnifiedItems,
      limit: 15,
      minPoolSize: 1,
    });
    setQuestions(generated);
    setQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
  }, [filteredList, rawUnifiedItems]);

  useEffect(() => {
    startQuiz();
  }, [startQuiz]);

  const currentQuestion = questions[questionIndex];
  const isAnswered = selectedAnswer !== null;

  const handleSelectAnswer = (opt: string) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedAnswer(opt);
    if (opt === currentQuestion.item.hanViet) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setQuestionIndex((prev) => prev + 1);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider tabular-nums">
            Câu {Math.min(questionIndex + 1, questions.length)} / {questions.length}
          </span>
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
            Điểm: {score} / {questionIndex}
          </span>
        </div>

        {currentQuestion && questionIndex < questions.length ? (
          <div className="space-y-6 text-center">
            <div>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium block mb-2">
                Âm Hán Việt tương ứng của chữ Hán này là gì?
              </span>
              <div className="text-7xl sm:text-8xl font-bold text-slate-900 dark:text-white tracking-tight my-4">
                {currentQuestion.item.displayChar}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Nghĩa gợi ý: <em>{currentQuestion.item.meaning}</em>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-left">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedAnswer === opt;
                const isCorrect = opt === currentQuestion.item.hanViet;

                let btnStyle =
                  "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:border-indigo-400";
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle =
                      "bg-indigo-50 dark:bg-indigo-950/70 border-indigo-600 text-indigo-900 dark:text-indigo-100 font-bold";
                  } else if (isSelected) {
                    btnStyle =
                      "bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-semibold";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectAnswer(opt)}
                    disabled={isAnswered}
                    className={`min-h-[48px] p-4 rounded-xl border-2 text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && (
                      <Check size={16} aria-hidden="true" className="text-indigo-600 dark:text-indigo-300" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full min-h-[44px] py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {questionIndex + 1 < questions.length
                    ? "Câu tiếp theo"
                    : "Xem kết quả"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mx-auto">
              <Award size={28} aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Hoàn tất bài trắc nghiệm
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              Bạn trả lời đúng{" "}
              <strong className="text-indigo-700 dark:text-indigo-300 text-base">
                {score} / {questions.length}
              </strong>{" "}
              câu ({Math.round((score / (questions.length || 1)) * 100)}%).
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={startQuiz}
                className="min-h-[44px] py-2.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Làm lại lượt khác
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
