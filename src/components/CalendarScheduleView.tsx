import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Trash2,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  CalendarCheck2,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  CalendarEvent,
  JLPT_STUDY_PRESETS,
  StudySchedulePreset,
  listUpcomingEvents,
  createCalendarEvent,
  deleteCalendarEvent,
} from "../lib/googleCalendar";

// Official Google G Logo SVG
function GoogleLogoSvg() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export function CalendarScheduleView() {
  const { user, calendarAccessToken, signInWithGoogle, requestCalendarAccess } = useAuth();

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Custom Event Form State
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customDate, setCustomDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [customTime, setCustomTime] = useState("19:30");
  const [customDuration, setCustomDuration] = useState(45); // minutes

  // Delete Confirmation Modal State (Mandatory destructive action guard per Workspace guidelines)
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick Preset Scheduling State
  const [selectedPreset, setSelectedPreset] = useState<StudySchedulePreset | null>(null);
  const [presetTargetDate, setPresetTargetDate] = useState<"today" | "tomorrow" | "weekend">("today");
  const [presetTargetHour, setPresetTargetHour] = useState("20:00");

  // Load upcoming events
  const fetchEvents = useCallback(async (token: string) => {
    setLoadingEvents(true);
    setErrorMsg(null);
    try {
      const data = await listUpcomingEvents(token);
      setEvents(data);
    } catch (err: any) {
      console.error("Error loading events:", err);
      setErrorMsg(err?.message || "Không thể tải danh sách sự kiện lịch.");
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    if (calendarAccessToken) {
      fetchEvents(calendarAccessToken);
    }
  }, [calendarAccessToken, fetchEvents]);

  // Handle Google Sign In / Grant Access
  const handleConnectCalendar = async () => {
    setErrorMsg(null);
    setActionLoading(true);
    try {
      if (!user) {
        const res = await signInWithGoogle();
        if (res.accessToken) {
          fetchEvents(res.accessToken);
          setSuccessMsg("Đã kết nối tài khoản Google Calendar thành công!");
        }
      } else {
        const token = await requestCalendarAccess();
        if (token) {
          fetchEvents(token);
          setSuccessMsg("Đã cấp quyền truy cập Google Calendar thành công!");
        }
      }
    } catch (err: any) {
      console.error("Connect error:", err);
      setErrorMsg(err?.message || "Không thể cấp quyền Google Calendar. Vui lòng thử lại.");
    } finally {
      setActionLoading(false);
    }
  };

  // Schedule a preset
  const handleSchedulePreset = async (preset: StudySchedulePreset) => {
    if (!calendarAccessToken) {
      handleConnectCalendar();
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // Calculate start Date
      const now = new Date();
      const target = new Date();

      if (presetTargetDate === "tomorrow") {
        target.setDate(now.getDate() + 1);
      } else if (presetTargetDate === "weekend") {
        const day = now.getDay();
        const diff = (6 - day + 7) % 7 || 7; // next Saturday
        target.setDate(now.getDate() + diff);
      }

      const [hours, minutes] = presetTargetHour.split(":").map(Number);
      target.setHours(hours || 20, minutes || 0, 0, 0);

      const endTarget = new Date(target.getTime() + preset.durationMinutes * 60 * 1000);

      await createCalendarEvent(calendarAccessToken, {
        summary: preset.title,
        description: `${preset.description}\n\nĐược lên lịch tự động bởi Nihongo N4 & N3 Master App.`,
        startDateTime: target.toISOString(),
        endDateTime: endTarget.toISOString(),
        colorId: preset.colorId,
      });

      setSuccessMsg(`Đã tạo lịch học "${preset.title}" vào Google Calendar!`);
      setSelectedPreset(null);
      await fetchEvents(calendarAccessToken);
    } catch (err: any) {
      console.error("Schedule preset error:", err);
      setErrorMsg(err?.message || "Không thể lên lịch học. Vui lòng thử lại.");
    } finally {
      setActionLoading(false);
    }
  };

  // Create custom event
  const handleCreateCustomEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calendarAccessToken) return;
    if (!customTitle.trim()) {
      setErrorMsg("Vui lòng nhập tiêu đề buổi học.");
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const [year, month, day] = customDate.split("-").map(Number);
      const [hours, minutes] = customTime.split(":").map(Number);
      const start = new Date(year, month - 1, day, hours, minutes, 0);
      const end = new Date(start.getTime() + customDuration * 60 * 1000);

      await createCalendarEvent(calendarAccessToken, {
        summary: customTitle.trim(),
        description: customDesc.trim() || "Lịch tự học Nihongo N4 & N3",
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        colorId: "9",
      });

      setSuccessMsg(`Đã thêm sự kiện "${customTitle}" vào Google Calendar!`);
      setShowCustomModal(false);
      setCustomTitle("");
      setCustomDesc("");
      await fetchEvents(calendarAccessToken);
    } catch (err: any) {
      console.error("Create custom error:", err);
      setErrorMsg(err?.message || "Không thể tạo sự kiện. Vui lòng thử lại.");
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm and delete event
  const handleConfirmDelete = async () => {
    if (!calendarAccessToken || !eventToDelete) return;
    setIsDeleting(true);
    setErrorMsg(null);
    try {
      await deleteCalendarEvent(calendarAccessToken, eventToDelete.id);
      setSuccessMsg(`Đã xóa sự kiện "${eventToDelete.summary}" khỏi Google Calendar.`);
      setEventToDelete(null);
      await fetchEvents(calendarAccessToken);
    } catch (err: any) {
      console.error("Delete error:", err);
      setErrorMsg(err?.message || "Không thể xóa sự kiện.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper format date/time
  const formatEventTime = (event: CalendarEvent) => {
    if (!event.start.dateTime) {
      return event.start.date || "Cả ngày";
    }
    const d = new Date(event.start.dateTime);
    const end = event.end.dateTime ? new Date(event.end.dateTime) : null;

    const dateStr = d.toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    });
    const startTimeStr = d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const endTimeStr = end
      ? end.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      : "";

    return `${dateStr} • ${startTimeStr}${endTimeStr ? ` - ${endTimeStr}` : ""}`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast notifications */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-start justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0 text-red-600 dark:text-red-400" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200 p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm flex items-start justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-200 p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Top Banner: Connection Status or Sign In Button */}
      {!calendarAccessToken ? (
        <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-700/30 dark:border-slate-800">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-xs border border-white/10">
              <Sparkles size={14} className="text-amber-300" />
              <span>Google Calendar Sync • JLPT N4 & N3</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Đồng bộ Lịch Học Tiếng Nhật với Google Calendar
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Lên lịch học tự động nhắc nhở trên điện thoại, đồng bộ thông báo trước 15 phút, nhắc nhở ôn Hán Tự Đông Du, Từ Vựng N3 Sou Matome và Luyện đề Chokai N4.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Official Google Material Style Sign in Button */}
              <button
                onClick={handleConnectCalendar}
                disabled={actionLoading}
                className="min-h-[48px] px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-3 border border-slate-200 cursor-pointer active:scale-98 disabled:opacity-50"
              >
                {actionLoading ? (
                  <RefreshCw size={18} className="animate-spin text-indigo-600" />
                ) : (
                  <GoogleLogoSvg />
                )}
                <span className="font-semibold text-slate-700">
                  {user ? "Cấp quyền Google Calendar" : "Đăng nhập với Google"}
                </span>
              </button>

              <div className="flex items-center gap-2 text-xs text-indigo-200 px-2 py-1">
                <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                <span>Bảo mật an toàn • Lưu token trong bộ nhớ tạm</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Connected Header Card */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-2xs">
              <CalendarIcon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Google Calendar đã kết nối
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Đang hoạt động
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tài khoản: <strong className="text-slate-700 dark:text-slate-200">{user?.email || "Google Account"}</strong> • Tự động nhắc nhở trước 15 phút
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => fetchEvents(calendarAccessToken)}
              disabled={loadingEvents}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              title="Làm mới sự kiện"
            >
              <RefreshCw
                size={15}
                className={loadingEvents ? "animate-spin text-indigo-600 dark:text-indigo-400" : ""}
              />
              <span>Làm mới</span>
            </button>

            <a
              href="https://calendar.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <span>Mở Google Calendar</span>
              <ExternalLink size={14} />
            </a>

            <button
              onClick={() => setShowCustomModal(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Plus size={16} />
              <span>Tạo lịch riêng</span>
            </button>
          </div>
        </div>
      )}

      {/* 1-Click JLPT Schedule Presets */}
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

        {/* Quick Target Time Selector */}
        <div className="bg-slate-100/80 dark:bg-slate-900/80 p-3 rounded-2xl flex flex-wrap items-center gap-3 border border-slate-200/60 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span className="font-bold text-slate-900 dark:text-white shrink-0">Khung giờ lên lịch:</span>
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setPresetTargetDate("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                presetTargetDate === "today"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              Tối nay
            </button>
            <button
              type="button"
              onClick={() => setPresetTargetDate("tomorrow")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                presetTargetDate === "tomorrow"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              Ngày mai
            </button>
            <button
              type="button"
              onClick={() => setPresetTargetDate("weekend")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                presetTargetDate === "weekend"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              Cuối tuần
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">Bắt đầu lúc:</span>
            <input
              type="time"
              value={presetTargetHour}
              onChange={(e) => setPresetTargetHour(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Presets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {JLPT_STUDY_PRESETS.map((preset) => {
            return (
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
                  onClick={() => handleSchedulePreset(preset)}
                  disabled={actionLoading}
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-98 disabled:opacity-50"
                >
                  <Plus size={15} />
                  <span>Lên lịch vào Google Calendar</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events List */}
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

                  {/* Delete Button triggering confirmation modal */}
                  <button
                    onClick={() => setEventToDelete(event)}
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

      {/* Custom Event Creator Modal */}
      {showCustomModal && (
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
                onClick={() => setShowCustomModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Tiêu đề buổi học *
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Ôn lại 44 mẫu ngữ pháp N4..."
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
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
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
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
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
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
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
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
                      onClick={() => setCustomDuration(mins)}
                      className={`min-h-[40px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        customDuration === mins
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
                  onClick={() => setShowCustomModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {actionLoading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Plus size={15} />
                  )}
                  <span>Lưu vào Google Calendar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory Destructive Action Confirmation Modal (Workspace Skill Requirement) */}
      {eventToDelete && (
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
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {eventToDelete.summary}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatEventTime(eventToDelete)}
                </p>
              </div>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setEventToDelete(null)}
                disabled={isDeleting}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                <span>Xóa sự kiện</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
