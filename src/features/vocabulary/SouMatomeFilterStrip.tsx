import { Database } from "lucide-react";

interface SouMatomeFilterStripProps {
  selectedWeek: number | "all";
  onSelectWeek: (week: number | "all") => void;
  selectedDay: number | "all";
  onSelectDay: (day: number | "all") => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  days: [number, string][];
  topics: string[];
  isCustomized: boolean;
  onOpenImportModal: () => void;
}

export function SouMatomeFilterStrip({
  selectedWeek,
  onSelectWeek,
  selectedDay,
  onSelectDay,
  selectedTopic,
  onSelectTopic,
  days,
  topics,
  isCustomized,
  onOpenImportModal,
}: SouMatomeFilterStripProps) {
  return (
    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Tuần:
          </span>
          {(
            [
              { id: "all", label: "Tất cả tuần" },
              { id: 1, label: "Tuần 1: Việc nhà (家事)" },
              { id: 2, label: "Tuần 2: Ra ngoài & Đi tàu (外出)" },
            ] as const
          ).map((week) => (
            <button
              key={String(week.id)}
              onClick={() => {
                onSelectWeek(week.id);
                onSelectDay("all");
                onSelectTopic("all");
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedWeek === week.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {week.label}
            </button>
          ))}
        </div>

        <button
          onClick={onOpenImportModal}
          className="px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          title="Nhập thêm từ vựng JSON/CSV hoặc xuất dữ liệu Sou Matome N3"
        >
          <Database size={13} />
          <span>Nhập / Xuất Sou Matome</span>
          {isCustomized && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
        </button>
      </div>

      {/* Day selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
          Ngày:
        </span>
        <button
          onClick={() => {
            onSelectDay("all");
            onSelectTopic("all");
          }}
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
            selectedDay === "all"
              ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          }`}
        >
          Tất cả ngày
        </button>
        {days.map(([dayNum, dayTitle]) => (
          <button
            key={dayNum}
            onClick={() => {
              onSelectDay(dayNum);
              onSelectTopic("all");
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
              selectedDay === dayNum
                ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {dayTitle}
          </button>
        ))}
      </div>

      {/* Topic selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
          Chủ đề:
        </span>
        <button
          onClick={() => onSelectTopic("all")}
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
            selectedTopic === "all"
              ? "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          }`}
        >
          Tất cả ({topics.length})
        </button>
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => onSelectTopic(topic)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
              selectedTopic === topic
                ? "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {topic}
          </button>
        ))}
      </div>
    </div>
  );
}
