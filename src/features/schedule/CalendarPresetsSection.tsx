import { CalendarCheck2, Plus } from "lucide-react";
import { JLPT_STUDY_PRESETS, StudySchedulePreset } from "../../services/googleCalendar";
import type { PresetTargetDate } from "./calendarFormatters";

interface CalendarPresetsSectionProps {
  presetTargetDate: PresetTargetDate;
  presetTargetHour: string;
  actionLoading: boolean;
  onChangeTargetDate: (val: PresetTargetDate) => void;
  onChangeTargetHour: (val: string) => void;
  onSchedulePreset: (preset: StudySchedulePreset) => void;
}

export function CalendarPresetsSection({
  presetTargetDate,
  presetTargetHour,
  actionLoading,
  onChangeTargetDate,
  onChangeTargetHour,
  onSchedulePreset,
}: CalendarPresetsSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck2 size={20} className="text-indigo-600 dark:text-indigo-400" />
            <span>Lên Lịch Nhanh 1-Chạm (JLPT Presets)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chọn giáo trình muốn học để hệ thống tự động thiết lập thời lượng và lời nhắc vào Google Calendar
          </p>
        </div>
      </div>

      <div className="bg-slate-100/80 dark:bg-slate-900/80 p-3 rounded-2xl flex flex-wrap items-center gap-3 border border-slate-200/60 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
        <span className="font-bold text-slate-900 dark:text-white shrink-0">Khung giờ lên lịch:</span>
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          {(
            [
              { id: "today", label: "Tối nay" },
              { id: "tomorrow", label: "Ngày mai" },
              { id: "weekend", label: "Cuối tuần" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTargetDate(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                presetTargetDate === item.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400">Bắt đầu lúc:</span>
          <input
            type="time"
            value={presetTargetHour}
            onChange={(e) => onChangeTargetHour(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {JLPT_STUDY_PRESETS.map((preset) => (
          <div
            key={preset.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {preset.title}
                </h4>
                <span className="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
                  {preset.durationMinutes} phút
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {preset.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSchedulePreset(preset)}
              disabled={actionLoading}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-98 disabled:opacity-50"
            >
              <Plus size={15} />
              <span>Lên lịch vào Google Calendar</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
