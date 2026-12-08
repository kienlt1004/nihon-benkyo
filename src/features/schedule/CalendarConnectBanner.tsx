import {
  Calendar as CalendarIcon,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GoogleLogoSvg } from "../../components/ui/GoogleLogoSvg";

interface CalendarConnectBannerProps {
  isConnected: boolean;
  userEmail: string | null;
  hasUser: boolean;
  actionLoading: boolean;
  loadingEvents: boolean;
  onConnect: () => void;
  onRefresh: () => void;
  onOpenCustomModal: () => void;
}

export function CalendarConnectBanner({
  isConnected,
  userEmail,
  hasUser,
  actionLoading,
  loadingEvents,
  onConnect,
  onRefresh,
  onOpenCustomModal,
}: CalendarConnectBannerProps) {
  if (!isConnected) {
    return (
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-700/30 dark:border-slate-800">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-xs border border-white/10">
            <Sparkles size={14} className="text-amber-300" />
            <span>Google Calendar Sync • JLPT N4 &amp; N3</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Đồng bộ Lịch Học Tiếng Nhật với Google Calendar
          </h1>
          <p className="text-sm text-indigo-100/90 leading-relaxed">
            Lên lịch học tự động nhắc nhở trên điện thoại, đồng bộ thông báo trước 15 phút, nhắc nhở ôn Hán Tự Đông Du, Từ Vựng N3 Sou Matome và Ngữ pháp JLPT.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={onConnect}
              disabled={actionLoading}
              className="min-h-[48px] px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-3 border border-slate-200 cursor-pointer active:scale-98 disabled:opacity-50"
            >
              {actionLoading ? (
                <RefreshCw size={18} className="animate-spin text-indigo-600" />
              ) : (
                <GoogleLogoSvg />
              )}
              <span className="font-semibold text-slate-700">
                {hasUser ? "Cấp quyền Google Calendar" : "Đăng nhập với Google"}
              </span>
            </button>

            <div className="flex items-center gap-2 text-xs text-indigo-200 px-2 py-1">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
              <span>Bảo mật an toàn • Lưu token trong bộ nhớ tạm</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-2xs">
          <CalendarIcon size={24} />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Google Calendar đã kết nối
            </h3>
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              · Đang hoạt động
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tài khoản: <strong className="text-slate-700 dark:text-slate-200">{userEmail || "Google Account"}</strong> • Tự động nhắc nhở trước 15 phút
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          onClick={onRefresh}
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
          onClick={onOpenCustomModal}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus size={16} />
          <span>Tạo lịch riêng</span>
        </button>
      </div>
    </div>
  );
}
