import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  prevLabel?: string;
  nextLabel?: string;
  centered?: boolean;
}

export function PaginationBar({
  page,
  totalPages,
  onPrev,
  onNext,
  prevLabel = "Trước",
  nextLabel = "Sau",
  centered = false,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Phân trang"
      className={`flex items-center gap-2 ${centered ? "justify-center pt-2" : ""}`}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={onPrev}
        aria-label={`Trang trước (${prevLabel})`}
        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
      >
        <ChevronLeft size={15} />
        <span>{prevLabel}</span>
      </button>
      <span
        aria-live="polite"
        className="text-xs font-semibold text-slate-700 dark:text-slate-200 px-2 tabular-nums"
      >
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={onNext}
        aria-label={`Trang sau (${nextLabel})`}
        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
      >
        <span>{nextLabel}</span>
        <ChevronRight size={15} />
      </button>
    </nav>
  );
}
