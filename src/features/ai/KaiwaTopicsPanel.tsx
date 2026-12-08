import { CheckCircle2, HelpCircle } from "lucide-react";
import { KAIWA_TOPICS, KaiwaTopic } from "./kaiwaTopics";

interface KaiwaTopicsPanelProps {
  activeTopic: KaiwaTopic;
  onSelectTopic: (topic: KaiwaTopic) => void;
}

export function KaiwaTopicsPanel({ activeTopic, onSelectTopic }: KaiwaTopicsPanelProps) {
  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <HelpCircle size={17} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
          <span>Chọn chủ đề đàm thoại</span>
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
          Chọn chủ đề bạn muốn luyện tập trước khi bắt đầu cuộc gọi:
        </p>

        <div className="space-y-2">
          {KAIWA_TOPICS.map((topic) => {
            const isSelected = activeTopic.id === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectTopic(topic)}
                className={`w-full min-h-[44px] p-3 rounded-xl text-left transition-colors border cursor-pointer ${
                  isSelected
                    ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200 font-semibold"
                    : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{topic.title}</span>
                  {isSelected && (
                    <CheckCircle2
                      size={16}
                      aria-hidden="true"
                      className="text-indigo-600 dark:text-indigo-400 shrink-0"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2">
          Mẹo luyện Kaiwa hiệu quả
        </h4>
        <ul className="text-xs space-y-1.5 leading-relaxed list-disc list-inside">
          <li>Nói rõ ràng và tự nhiên theo tốc độ của bạn.</li>
          <li>
            Nếu chưa nghe rõ, hãy nói <em>&quot;もう一度言ってください&quot;</em> (Xin hãy nhắc lại một lần nữa).
          </li>
          <li>Có thể ngắt lời bất kỳ lúc nào bằng nút &quot;Ngắt lời&quot;.</li>
        </ul>
      </div>
    </div>
  );
}
