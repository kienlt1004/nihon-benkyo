import { RefreshCw, Trash2 } from "lucide-react";
import type { CalendarEvent } from "../../services/googleCalendar";
import { formatEventTime } from "./calendarFormatters";

interface DeleteEventModalProps {
  event: CalendarEvent | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteEventModal({
  event,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteEventModalProps) {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <Trash2 size={24} />
        </div>

        <div className="text-center space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Xác nhận xóa sự kiện lịch?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Buổi học sau sẽ bị xóa vĩnh viễn khỏi Google Calendar chính của bạn:
          </p>
          <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-left mt-2">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{event.summary}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {formatEventTime(event)}
            </p>
          </div>
        </div>

        <div className="pt-2 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isDeleting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={15} />}
            <span>Xóa sự kiện</span>
          </button>
        </div>
      </div>
    </div>
  );
}
