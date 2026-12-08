import {
  Calendar as CalendarIcon,
  CalendarCheck2,
  Clock,
  ExternalLink,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { CalendarEvent } from "../../services/googleCalendar";
import { formatEventTime } from "./calendarFormatters";

interface CalendarEventsListProps {
  events: CalendarEvent[];
  loadingEvents: boolean;
  onRequestDelete: (event: CalendarEvent) => void;
}

export function CalendarEventsList({
  events,
  loadingEvents,
  onRequestDelete,
}: CalendarEventsListProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock size={19} className="text-indigo-600 dark:text-indigo-400" />
            <span>Sự kiện sắp diễn ra trên Lịch</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Danh sách các buổi học được đồng bộ thời gian thực từ Google Calendar của bạn
          </p>
        </div>
        <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg">
          {events.length} buổi học
        </span>
      </div>

      {loadingEvents ? (
        <div className="py-12 text-center space-y-2">
          <RefreshCw size={24} className="animate-spin text-indigo-600 dark:text-indigo-400 mx-auto" />
          <p className="text-xs font-medium text-slate-400">Đang tải sự kiện từ Google Calendar...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="py-12 text-center rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <CalendarIcon size={32} className="text-slate-300 dark:text-slate-600 mx-auto" />
          <div className="max-w-sm mx-auto space-y-1">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Chưa có lịch học sắp tới</p>
            <p className="text-xs text-slate-400">
              Hãy bấm một trong các gợi ý lên lịch nhanh 1-chạm phía trên để đặt lịch học ngay.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {events.map((event) => (
            <div
              key={event.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                  <CalendarCheck2 size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {event.summary}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Clock size={12} className="text-slate-400" />
                    <span>{formatEventTime(event)}</span>
                  </p>
                  {event.description && (
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-1 max-w-lg">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {event.htmlLink && (
                  <a
                    href={event.htmlLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Mở sự kiện trên web"
                  >
                    <ExternalLink size={13} />
                    <span className="hidden sm:inline">Xem</span>
                  </a>
                )}

                <button
                  onClick={() => onRequestDelete(event)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Xóa sự kiện khỏi Google Calendar"
                >
                  <Trash2 size={13} />
                  <span className="hidden sm:inline">Xóa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
