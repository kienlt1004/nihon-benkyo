import { useCallback, useEffect, useState } from "react";
import { Award, Eye, FileCheck, Layers } from "lucide-react";
import { de30Exam } from "../../data/de30Exam";
import type { VocabularyItem } from "../../data/vocabulary";
import { useAuth } from "../auth/AuthContext";
import { De30AnswerKey } from "./De30AnswerKey";
import { De30ExamPanel } from "./De30ExamPanel";
import { QuizHistorySidebar } from "./QuizHistorySidebar";
import { RandomVocabQuizPanel } from "./RandomVocabQuizPanel";

interface QuizViewProps {
  data: VocabularyItem[];
  selectedLesson: number | "all";
  onSelectLesson: (lesson: number | "all") => void;
  lessons: number[];
  onLookupWord: (word: string) => void;
}

export function QuizView({
  data,
  selectedLesson,
  onSelectLesson,
  lessons,
  onLookupWord,
}: QuizViewProps) {
  const [activeTab, setActiveTab] = useState<"de30" | "random">("de30");

  const [de30Index, setDe30Index] = useState(0);
  const [de30Answers, setDe30Answers] = useState<Record<number, number>>({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [showKanji, setShowKanji] = useState(false);
  const [hasSavedDe30, setHasSavedDe30] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState<VocabularyItem | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);

  const { saveQuizResult, quizHistory, studyStats } = useAuth();

  const generateRandomQuestion = useCallback(() => {
    if (!data || data.length === 0) return;
    const randomItem = data[Math.floor(Math.random() * data.length)];
    setCurrentQuestion(randomItem);

    const wrongOptions: string[] = [];
    let attempts = 0;
    while (wrongOptions.length < 3 && attempts < 50) {
      attempts++;
      const randomWrong = data[Math.floor(Math.random() * data.length)];
      if (
        randomWrong.id !== randomItem.id &&
        !wrongOptions.includes(randomWrong.meaning) &&
        randomWrong.meaning !== randomItem.meaning
      ) {
        wrongOptions.push(randomWrong.meaning);
      }
    }

    const allOptions = [randomItem.meaning, ...wrongOptions].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setSelectedAnswer(null);
  }, [data]);

  useEffect(() => {
    if (data && data.length > 0) {
      generateRandomQuestion();
    }
  }, [data, generateRandomQuestion]);

  const handleRandomAnswer = (answer: string) => {
    if (selectedAnswer || !currentQuestion) return;

    setSelectedAnswer(answer);
    const correct = answer === currentQuestion.meaning;

    const newTotal = totalQuestions + 1;
    const newScore = correct ? score + 1 : score;
    setTotalQuestions(newTotal);
    if (correct) {
      setScore(newScore);
    }

    if (newTotal > 0 && newTotal % 5 === 0) {
      saveQuizResult(newScore, newTotal, String(selectedLesson));
    }

    setTimeout(() => {
      generateRandomQuestion();
    }, 1200);
  };

  const handleFinishRandomRound = () => {
    if (totalQuestions > 0) {
      saveQuizResult(score, totalQuestions, String(selectedLesson));
    }
    setScore(0);
    setTotalQuestions(0);
    generateRandomQuestion();
  };

  const currentDe30Q = de30Exam.questions[de30Index];

  const handleSelectDe30Option = (optionIndex: number) => {
    if (de30Answers[currentDe30Q.id] !== undefined) return;
    const newAnswers = { ...de30Answers, [currentDe30Q.id]: optionIndex };
    setDe30Answers(newAnswers);

    const answeredCount = Object.keys(newAnswers).length;
    if (answeredCount === de30Exam.questions.length && !hasSavedDe30) {
      let correctTotal = 0;
      de30Exam.questions.forEach((q) => {
        if (newAnswers[q.id] === q.correctAnswer) {
          correctTotal++;
        }
      });
      saveQuizResult(correctTotal, de30Exam.questions.length, "Đề 30 (Dora)");
      setHasSavedDe30(true);
    }
  };

  const de30CorrectCount = de30Exam.questions.reduce(
    (acc, q) => (de30Answers[q.id] === q.correctAnswer ? acc + 1 : acc),
    0
  );
  const de30AnsweredCount = Object.keys(de30Answers).length;

  const handleResetDe30 = () => {
    setDe30Answers({});
    setDe30Index(0);
    setHasSavedDe30(false);
  };

  const handleSaveDe30Progress = () => {
    if (de30AnsweredCount === 0) return;
    saveQuizResult(de30CorrectCount, de30AnsweredCount, "Đề 30 (Dora)");
    setHasSavedDe30(true);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={activeTab === "de30"}
            onClick={() => setActiveTab("de30")}
            className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "de30"
                ? "bg-indigo-600 text-white"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <FileCheck size={16} aria-hidden="true" />
            <span>Đề 30 — Thi Thử N4 (20 câu)</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "random"}
            onClick={() => setActiveTab("random")}
            className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "random"
                ? "bg-indigo-600 text-white"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Layers size={16} aria-hidden="true" />
            <span>Trắc nghiệm từ vựng theo bài</span>
          </button>
        </div>

        {activeTab === "de30" ? (
          <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              aria-pressed={showKanji}
              onClick={() => setShowKanji(!showKanji)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Eye size={14} aria-hidden="true" />
              <span>{showKanji ? "Dạng Kana" : "Dạng Kanji"}</span>
            </button>

            <button
              type="button"
              aria-pressed={showAnswerKey}
              onClick={() => setShowAnswerKey(!showAnswerKey)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Award size={14} aria-hidden="true" />
              <span>{showAnswerKey ? "Ẩn đáp án đề" : "Bảng đáp án"}</span>
            </button>
          </div>
        ) : (
          <div className="self-end sm:self-center">
            <select
              aria-label="Chọn bài học cho trắc nghiệm"
              value={selectedLesson === "all" ? "all" : String(selectedLesson)}
              onChange={(e) => {
                const val = e.target.value;
                onSelectLesson(val === "all" ? "all" : Number(val));
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Tất cả bài</option>
              {lessons.map((lesson) => (
                <option key={lesson} value={lesson}>
                  {lesson === 35 ? "Đề 30 (Dora)" : `Bài ${lesson}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {activeTab === "de30" && showAnswerKey && <De30AnswerKey />}

      {activeTab === "de30" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <De30ExamPanel
            de30Index={de30Index}
            de30Answers={de30Answers}
            showKanji={showKanji}
            de30CorrectCount={de30CorrectCount}
            de30AnsweredCount={de30AnsweredCount}
            onSelectIndex={setDe30Index}
            onSelectOption={handleSelectDe30Option}
            onReset={handleResetDe30}
            onLookupWord={onLookupWord}
          />
          <QuizHistorySidebar
            mode="de30"
            quizHistory={quizHistory}
            de30CorrectCount={de30CorrectCount}
            de30AnsweredCount={de30AnsweredCount}
            hasSavedDe30={hasSavedDe30}
            onSaveDe30Progress={handleSaveDe30Progress}
          />
        </div>
      ) : (
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
          <RandomVocabQuizPanel
            currentQuestion={currentQuestion}
            options={options}
            selectedAnswer={selectedAnswer}
            score={score}
            totalQuestions={totalQuestions}
            onSelectAnswer={handleRandomAnswer}
            onFinishRound={handleFinishRandomRound}
            onLookupWord={onLookupWord}
          />
          <QuizHistorySidebar
            mode="random"
            quizHistory={quizHistory}
            studyStats={studyStats}
          />
        </div>
      )}
    </div>
  );
}
