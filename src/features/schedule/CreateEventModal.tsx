import React from "react";
import { Calendar as CalendarIcon, Plus, RefreshCw, X } from "lucide-react";

interface CreateEventModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  actionLoading: boolean;
  onChangeTitle: (val: string) => void;
  onChangeDescription: (val: string) => void;
  onChangeDate: (val: string) => void;
  onChangeTime: (val: string) => void;
  onChangeDuration: (val: number) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateEventModal({
  isOpen,
  title,
  description,
  date,
  time,
  duration,
  actionLoading,
  onChangeTitle,
  onChangeDescription,
  onChangeDate,
  onChangeTime,
  onChangeDuration,
  onClose,
  onSubmit,
}: CreateEventModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <CalendarIcon size={20} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Tạo lịch học tùy chỉnh
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Tiêu đề buổi học *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Ôn lại 44 mẫu ngữ pháp N4..."
              value={title}
              onChange={(e) => onChangeTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Ghi chú mục tiêu
            </label>
            <textarea
              rows={2}
              placeholder="Mục tiêu số từ thuộc, bài kiểm tra cần làm..."
              value={description}
              onChange={(e) => onChangeDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Ngày học
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => onChangeDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Giờ bắt đầu
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => onChangeTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Thời lượng
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[30, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onChangeDuration(mins)}
                  className={`min-h-[40px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    duration === mins
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {mins} phút
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {actionLoading ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={15} />}
              <span>Lưu vào Google Calendar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
