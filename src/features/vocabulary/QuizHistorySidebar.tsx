import { Cloud, History, Trophy } from "lucide-react";
import type { QuizRecord, StudyStats } from "../../types";

interface QuizHistorySidebarProps {
  mode: "de30" | "random";
  quizHistory: QuizRecord[];
  studyStats?: StudyStats;
  de30CorrectCount?: number;
  de30AnsweredCount?: number;
  hasSavedDe30?: boolean;
  onSaveDe30Progress?: () => void;
}

export function QuizHistorySidebar({
  mode,
  quizHistory,
  studyStats,
  de30CorrectCount = 0,
  de30AnsweredCount = 0,
  hasSavedDe30 = false,
  onSaveDe30Progress,
}: QuizHistorySidebarProps) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col ${
        mode === "de30" ? "h-auto min-h-[520px]" : "h-[520px]"
      }`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
          {mode === "de30" ? (
            <>
              <Trophy size={16} className="text-indigo-600 dark:text-indigo-400" />
              <span>Tiến độ làm Đề 30</span>
            </>
          ) : (
            <>
              <History size={16} className="text-indigo-600 dark:text-indigo-400" />
              <span>Lịch sử làm bài trắc nghiệm</span>
            </>
          )}
        </div>
        <span title="Đồng bộ Firestore">
          <Cloud size={15} className="text-emerald-500" />
        </span>
      </div>

      {mode === "de30" ? (
        <div className="py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-2xl p-4 text-center shadow-xs">
            <div className="text-xs font-medium text-indigo-100">Điểm số hiện tại</div>
            <div className="text-3xl font-black my-1">{de30CorrectCount} / 20</div>
            <div className="text-xs text-indigo-200 font-medium">
              Đã hoàn thành {de30AnsweredCount} / 20 câu (
              {Math.round((de30AnsweredCount / 20) * 100)}%)
            </div>
          </div>

          {de30AnsweredCount > 0 && onSaveDe30Progress && (
            <div className="mt-3">
              <button
                onClick={onSaveDe30Progress}
                disabled={hasSavedDe30}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  hasSavedDe30
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default"
                    : "bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                }`}
              >
                {hasSavedDe30 ? "✓ Đã lưu kết quả lên Firestore" : "Lưu kết quả lên Cloud"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="py-3 border-b border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-center">
          <div className="bg-indigo-50 dark:bg-indigo-950/60 p-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Điểm cao nhất</div>
            <div className="text-lg font-black text-indigo-700 dark:text-indigo-400">
              {studyStats?.highestScore || 0}
            </div>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/60 p-2.5 rounded-xl border border-amber-100 dark:border-amber-900/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Đã hoàn thành</div>
            <div className="text-lg font-black text-amber-700 dark:text-amber-400">
              {quizHistory.length} bài
            </div>
          </div>
        </div>
      )}

      <div className={mode === "de30" ? "mt-4 flex-1 flex flex-col" : "flex-1 flex flex-col overflow-hidden"}>
        {mode === "de30" && (
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <History size={14} className="text-slate-400" />
            <span>Lịch sử các lần thi trước</span>
          </div>
        )}

        <div
          className={`flex-1 overflow-y-auto space-y-2 pr-1 ${
            mode === "de30" ? "max-h-[260px]" : "py-2"
          }`}
        >
          {quizHistory.length > 0 ? (
            quizHistory.map((item, idx) => (
              <div
                key={item.id || idx}
                className="bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {item.lesson === "all"
                      ? "Tất cả bài"
                      : item.lesson.includes("30")
                      ? "Đề 30 (Dora)"
                      : `Bài ${item.lesson}`}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-indigo-700 dark:text-indigo-400 text-sm">
                    {item.score}/{item.total}
                  </div>
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    {Math.round((item.score / (item.total || 1)) * 100)}%{mode === "random" ? " đúng" : ""}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              {mode === "de30"
                ? "Chưa có lượt nộp bài nào. Chọn đáp án các câu bên trái và kết quả sẽ tự động được ghi nhận."
                : "Chưa có lượt làm bài nào. Trả lời câu hỏi bên trái, điểm số sẽ tự động lưu lên Firestore."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
