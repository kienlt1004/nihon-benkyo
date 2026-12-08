import { CheckCircle2, HelpCircle, Sparkles } from "lucide-react";
import { grammarComparison } from "../../data/grammar";

const SUMMARY_COLORS = [
  "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200",
  "border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200",
  "border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200",
  "border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200",
];

const BADGE_COLORS = [
  "bg-emerald-600 text-white",
  "bg-sky-600 text-white",
  "bg-amber-600 text-white",
  "bg-indigo-600 text-white",
];

export function GrammarComparisonTab() {
  return (
    <div className="space-y-6">
      {/* Section 1: Quick table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-amber-400" />
            <h3 className="font-bold text-sm sm:text-base tracking-tight">
              ⭐ Bảng phân biệt nhanh: から vs たら vs てから vs たから
            </h3>
          </div>
          <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700">
            Trọng tâm N4
          </span>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {grammarComparison.summaryTable.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border ${SUMMARY_COLORS[idx % SUMMARY_COLORS.length]} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-base">{item.pattern}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${BADGE_COLORS[idx % BADGE_COLORS.length]}`}
                    >
                      {item.tip.split(" ")[0]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mb-2">
                    {item.meaning}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold">
                  👉 Nhớ: <span className="underline decoration-dotted">{item.tip}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: 4-sentence comparison */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <span className="text-orange-500">🔥</span> So sánh 4 câu cùng ngữ cảnh (Thời tiết & Ra ngoài)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Cùng hành động "ra ngoài", nhưng thay đổi mẫu câu sẽ làm thay đổi hoàn toàn bản chất và
          logic của câu.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grammarComparison.examplesComparison.map((ex, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200/70 dark:border-indigo-800/70">
                  {ex.pattern}
                </span>
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-sm mb-1 font-sans">
                {ex.jp}
              </div>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                {ex.vi}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80 font-sans">
                💡 <span className="text-slate-700 dark:text-slate-300 font-medium">{ex.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Critical distinction */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 dark:from-indigo-950 dark:to-slate-950 text-white rounded-2xl shadow-sm p-5 sm:p-6 border border-indigo-800/40 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-amber-400 text-indigo-950 rounded-lg font-bold">⚡</div>
          <h3 className="font-bold text-base sm:text-lg text-amber-300">
            {grammarComparison.keyPairComparison.title}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
          <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-4 rounded-xl">
            <div className="text-xs font-mono text-amber-300 font-semibold mb-1">
              1. THỨ TỰ HÀNH ĐỘNG (てから)
            </div>
            <div className="text-base font-bold mb-1">
              {grammarComparison.keyPairComparison.item1.jp}
            </div>
            <div className="text-xs text-slate-300 mb-2">
              {grammarComparison.keyPairComparison.item1.vi}
            </div>
            <div className="text-xs bg-black/30 p-2 rounded text-emerald-300 font-medium">
              👉 {grammarComparison.keyPairComparison.item1.explain}
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-4 rounded-xl">
            <div className="text-xs font-mono text-sky-300 font-semibold mb-1">
              2. NGUYÊN NHÂN / LÝ DO (たから)
            </div>
            <div className="text-base font-bold mb-1">
              {grammarComparison.keyPairComparison.item2.jp}
            </div>
            <div className="text-xs text-slate-300 mb-2">
              {grammarComparison.keyPairComparison.item2.vi}
            </div>
            <div className="text-xs bg-black/30 p-2 rounded text-sky-300 font-medium">
              👉 {grammarComparison.keyPairComparison.item2.explain}
            </div>
          </div>
        </div>

        <div className="bg-amber-400/20 border border-amber-300/30 rounded-xl p-3 text-xs text-amber-100 font-medium">
          🚨 <strong>Lưu ý:</strong> {grammarComparison.keyPairComparison.takeaway}
        </div>
      </div>

      {/* Section 4: Mnemonic checklist */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <HelpCircle size={18} className="text-indigo-600 dark:text-indigo-400" />
          🧠 Mẹo tự hỏi phản xạ nhanh khi làm bài trắc nghiệm / điền từ
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Mỗi khi nhìn thấy chỗ trống cần điền mẫu liên kết, hãy tự đặt 4 câu hỏi theo thứ tự:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {grammarComparison.tips.map((tip, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              <span className="text-slate-700 dark:text-slate-300">{tip.q}</span>
              <span className="font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
                {tip.a}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
          <CheckCircle2
            size={18}
            className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
          />
          <div>
            <strong>Lời khuyên khi ôn thi N4:</strong> {grammarComparison.advice}
          </div>
        </div>
      </div>
    </div>
  );
}
