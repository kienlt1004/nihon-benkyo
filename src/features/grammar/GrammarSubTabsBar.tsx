import { BookOpen, Sparkles } from "lucide-react";
import { SearchInput } from "../../components/ui/SearchInput";
import { GrammarSubTab } from "./grammarFilters";

interface GrammarSubTabsBarProps {
  subTab: GrammarSubTab;
  onSelectSubTab: (tab: GrammarSubTab) => void;
  jlptCount: number;
  coreCount: number;
  de30Count: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function GrammarSubTabsBar({
  subTab,
  onSelectSubTab,
  jlptCount,
  coreCount,
  de30Count,
  searchQuery,
  onSearchChange,
}: GrammarSubTabsBarProps) {
  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div role="tablist" aria-label="Chuyên mục ngữ pháp" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {(
          [
            {
              id: "jlpt",
              label: `Tổng hợp N5–N4–N3 (${jlptCount || 671})`,
              icon: BookOpen,
            },
            {
              id: "all",
              label: `Trọng tâm N4 (${coreCount})`,
              icon: BookOpen,
            },
            {
              id: "de30",
              label: `Đề 30 (${de30Count})`,
              icon: Sparkles,
            },
            {
              id: "compare",
              label: "Chuyên đề so sánh",
              icon: Sparkles,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectSubTab(tab.id)}
              className={`min-h-[40px] px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                active
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab !== "compare" && (
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Tìm mẫu câu, nghĩa, giải thích..."
          ariaLabel="Tìm kiếm ngữ pháp"
          className="flex-1 lg:max-w-xs"
        />
      )}
    </div>
  );
}
