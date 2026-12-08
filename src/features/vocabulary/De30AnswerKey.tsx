import { Award } from "lucide-react";
import { de30Exam } from "../../data/de30Exam";

export function De30AnswerKey() {
  return (
    <div className="bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 animate-in fade-in zoom-in-95 duration-150">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-amber-200/80 dark:border-amber-800/60">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-amber-600 dark:text-amber-400" />
          <h4 className="font-extrabold text-sm text-amber-950 dark:text-amber-200">
            Bảng Đáp Án Chuẩn: ĐỀ 30 - TỪ VỰNG N4 (Dora Nihongo)
          </h4>
        </div>
        <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded-md">
          20 / 20 câu
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        {[
          { label: "CÂU 1 - 10:", range: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
          { label: "CÂU 11 - 20:", range: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
        ].map((group) => (
          <div
            key={group.label}
            className="bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-xl border border-amber-200/60 dark:border-amber-900/60"
          >
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              {group.label}
            </div>
            <div className="grid grid-cols-10 gap-1 text-center font-bold">
              {group.range.map((c) => (
                <div
                  key={c}
                  className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  <span className="text-[9px] text-slate-400 block font-normal">C{c}</span>
                  <strong className="text-indigo-700 dark:text-indigo-400">
                    {de30Exam.questions[c - 1].correctAnswer}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
