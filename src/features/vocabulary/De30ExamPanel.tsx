import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { de30Exam, ExamQuestion } from "../../data/de30Exam";

interface De30ExamPanelProps {
  de30Index: number;
  de30Answers: Record<number, number>;
  showKanji: boolean;
  de30CorrectCount: number;
  de30AnsweredCount: number;
  onSelectIndex: (idx: number) => void;
  onSelectOption: (optionIndex: number) => void;
  onReset: () => void;
  onLookupWord: (word: string) => void;
}

export function De30ExamPanel({
  de30Index,
  de30Answers,
  showKanji,
  de30CorrectCount,
  de30AnsweredCount,
  onSelectIndex,
  onSelectOption,
  onReset,
  onLookupWord,
}: De30ExamPanelProps) {
  const currentDe30Q: ExamQuestion = de30Exam.questions[de30Index];
  const userDe30Selected = de30Answers[currentDe30Q.id];

  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
            Dora Nihongo
          </span>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
            Đề 30: Câu {currentDe30Q.id} / 20
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-xs text-slate-400 font-semibold">Đúng / Đã làm</div>
            <div className="text-sm font-black text-indigo-950 dark:text-indigo-200">
              {de30CorrectCount} / {de30AnsweredCount} câu
            </div>
          </div>

          <button
            onClick={onReset}
            title="Làm lại đề thi"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Danh sách câu hỏi:
        </div>
        <div className="grid grid-cols-10 sm:grid-cols-20 gap-1 sm:gap-1.5">
          {de30Exam.questions.map((q, idx) => {
            const ans = de30Answers[q.id];
            const isCurrent = idx === de30Index;
            const isAnswered = ans !== undefined;
            const isRight = isAnswered && ans === q.correctAnswer;

            let style =
              "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700";
            if (isCurrent) {
              style = "bg-indigo-600 text-white font-extrabold ring-2 ring-indigo-400 shadow-xs";
            } else if (isAnswered) {
              style = isRight
                ? "bg-emerald-500 text-white font-bold border border-emerald-600"
                : "bg-rose-500 text-white font-bold border border-rose-600";
            }

            return (
              <button
                key={q.id}
                onClick={() => onSelectIndex(idx)}
                className={`h-8 rounded-lg text-xs transition-all flex items-center justify-center cursor-pointer ${style}`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 relative">
        <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase mb-4">
          <span>Câu số {currentDe30Q.id}</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
            {userDe30Selected === undefined
              ? "Chưa trả lời"
              : userDe30Selected === currentDe30Q.correctAnswer
              ? "✓ Chính xác"
              : "✕ Chưa chính xác"}
          </span>
        </div>

        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-relaxed mb-6 font-sans">
          {showKanji && currentDe30Q.kanjiQuestion
            ? currentDe30Q.kanjiQuestion
            : currentDe30Q.question}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {currentDe30Q.options.map((opt, oIdx) => {
            const optionNum = oIdx + 1;
            const isSelected = userDe30Selected === optionNum;
            const isTargetCorrect = optionNum === currentDe30Q.correctAnswer;

            let btnStyle =
              "bg-slate-50/70 dark:bg-slate-800/80 border-2 border-slate-200/90 dark:border-slate-700/80 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 text-slate-800 dark:text-slate-100";

            if (userDe30Selected !== undefined) {
              if (isTargetCorrect) {
                btnStyle =
                  "bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold shadow-2xs";
              } else if (isSelected) {
                btnStyle =
                  "bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-500 text-rose-900 dark:text-rose-200 font-bold";
              } else {
                btnStyle =
                  "bg-slate-50 dark:bg-slate-800/40 border-2 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-60";
              }
            }

            return (
              <button
                key={oIdx}
                disabled={userDe30Selected !== undefined}
                onClick={() => onSelectOption(optionNum)}
                className={`p-4 rounded-2xl text-left font-sans transition-all flex items-center justify-between cursor-pointer min-h-[58px] ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                      isTargetCorrect && userDe30Selected !== undefined
                        ? "bg-emerald-500 text-white"
                        : isSelected && !isTargetCorrect
                        ? "bg-rose-500 text-white"
                        : "bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {optionNum}
                  </span>
                  <span className="text-base font-bold">{opt}</span>
                </div>

                {userDe30Selected !== undefined && isTargetCorrect && (
                  <CheckCircle2
                    size={20}
                    className="text-emerald-600 dark:text-emerald-400 shrink-0 ml-2"
                  />
                )}
                {userDe30Selected !== undefined && isSelected && !isTargetCorrect && (
                  <XCircle size={20} className="text-rose-500 dark:text-rose-400 shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>

        {userDe30Selected !== undefined && (
          <div className="bg-gradient-to-br from-indigo-50/60 to-slate-50 dark:from-indigo-950/40 dark:to-slate-800/80 border border-indigo-100/80 dark:border-indigo-900/60 rounded-2xl p-5 space-y-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-indigo-100 dark:border-indigo-900/60 pb-2">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                <HelpCircle size={15} className="text-indigo-600 dark:text-indigo-400" />
                <span>Giải thích chi tiết câu {currentDe30Q.id}</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                Đáp án đúng: {currentDe30Q.correctAnswer}
              </span>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">
                Dịch nghĩa tiếng Việt:
              </div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {currentDe30Q.translation}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">
                Phân tích đáp án:
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-0.5">
                {currentDe30Q.explanation}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-indigo-100/60 dark:border-indigo-900/60 text-xs">
              <div className="bg-white/80 dark:bg-slate-800/80 p-2.5 rounded-xl border border-indigo-100/50 dark:border-indigo-900/50">
                <span className="font-bold text-indigo-900 dark:text-indigo-300 block mb-0.5">
                  📚 Ngữ pháp trọng tâm:
                </span>
                <span className="text-slate-600 dark:text-slate-400">{currentDe30Q.keyGrammar}</span>
              </div>

              <div className="bg-white/80 dark:bg-slate-800/80 p-2.5 rounded-xl border border-indigo-100/50 dark:border-indigo-900/50">
                <span className="font-bold text-indigo-900 dark:text-indigo-300 block mb-0.5">
                  🔤 Từ vựng cần nhớ:
                </span>
                <span className="text-slate-600 dark:text-slate-400">{currentDe30Q.keyVocab}</span>
              </div>
            </div>

            <div className="pt-1 text-right">
              <button
                onClick={() => onLookupWord(`Giải thích câu đề thi N4: ${currentDe30Q.question}`)}
                className="inline-flex items-center gap-1 text-xs text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-100 font-semibold bg-white dark:bg-slate-800 px-3 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
              >
                <Sparkles size={12} className="text-amber-500" />
                <span>Tra cứu ngữ pháp câu này với Google AI</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            disabled={de30Index === 0}
            onClick={() => onSelectIndex(de30Index - 1)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              de30Index === 0
                ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
            }`}
          >
            <ChevronLeft size={16} />
            <span>Câu trước</span>
          </button>

          <div className="text-xs font-bold text-slate-400">
            {de30Index + 1} / {de30Exam.questions.length}
          </div>

          <button
            disabled={de30Index === de30Exam.questions.length - 1}
            onClick={() => onSelectIndex(de30Index + 1)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              de30Index === de30Exam.questions.length - 1
                ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
            }`}
          >
            <span>Câu kế tiếp</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
