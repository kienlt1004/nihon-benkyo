import React from "react";
import { User } from "firebase/auth";
import {
  Bell,
  CheckCircle,
  ChevronDown,
  Cloud,
  Database,
  LogIn,
  LogOut,
  Moon,
  Star,
  Sun,
  User as UserIcon,
} from "lucide-react";

interface UserProfileDropdownProps {
  user: User | null;
  isAdmin: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  starredCount: number;
  masteredCount: number;
  isOpen: boolean;
  menuRef: React.RefObject<HTMLDivElement | null>;
  onToggle: () => void;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenSyncTab: (tab: "vocab" | "cron" | "billing") => void;
}

export function UserProfileDropdown({
  user,
  isAdmin,
  isDark,
  onToggleTheme,
  starredCount,
  masteredCount,
  isOpen,
  menuRef,
  onToggle,
  onClose,
  onSignIn,
  onSignOut,
  onOpenSyncTab,
}: UserProfileDropdownProps) {
  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={user ? `Tài khoản ${user.displayName || user.email}` : "Menu tài khoản"}
        className="h-10 px-2.5 sm:px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors text-slate-800 dark:text-slate-100 flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
      >
        {user ? (
          user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "Ảnh đại diện"}
              className="w-6 h-6 rounded-full object-cover ring-1 ring-indigo-500 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user.displayName?.charAt(0) || "U"}
            </div>
          )
        ) : (
          <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <UserIcon size={14} aria-hidden="true" />
          </div>
        )}
        <span className="text-xs font-semibold max-w-[110px] truncate hidden sm:inline">
          {user ? user.displayName || user.email : "Tài khoản"}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-slate-500 dark:text-slate-400 transition-transform duration-150 shrink-0 ${
            isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Menu tài khoản"
          className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50 text-slate-800 dark:text-slate-200 space-y-2.5"
        >
          {user ? (
            <div className="flex items-center gap-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Ảnh đại diện"}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  {user.displayName?.charAt(0) || "U"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {user.displayName || "Người dùng"}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{user.email}</p>
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 mt-0.5">
                  <Cloud size={12} aria-hidden="true" />
                  <span>Đã bật đồng bộ đám mây</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Đăng nhập Google để lưu tiến độ lên Firestore và dùng tính năng AI.
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  onSignIn();
                }}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn size={14} aria-hidden="true" />
                <span>Đăng nhập Google</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 py-2 border-b border-slate-100 dark:border-slate-800 text-center">
            <div className="bg-slate-50 dark:bg-slate-800/70 p-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-slate-900 dark:text-white font-bold text-sm flex items-center justify-center gap-1 tabular-nums">
                <Star size={13} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                <span>{starredCount}</span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                Đã lưu
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/70 p-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-slate-900 dark:text-white font-bold text-sm flex items-center justify-center gap-1 tabular-nums">
                <CheckCircle
                  size={13}
                  aria-hidden="true"
                  className="text-indigo-600 dark:text-indigo-400"
                />
                <span>{masteredCount}</span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                Đã thuộc
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={onToggleTheme}
              className="w-full min-h-[40px] py-2 px-3 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium rounded-xl flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isDark ? (
                  <Sun size={15} aria-hidden="true" className="text-indigo-500 dark:text-indigo-400" />
                ) : (
                  <Moon size={15} aria-hidden="true" className="text-indigo-600" />
                )}
                <span>Đổi giao diện</span>
              </span>
              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {isDark ? "Tối" : "Sáng"}
              </span>
            </button>

            {user && isAdmin && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onClose();
                    onOpenSyncTab("vocab");
                  }}
                  className="w-full min-h-[40px] py-2 px-3 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Database size={15} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                  <span>Cơ sở dữ liệu (Firestore)</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onClose();
                    onOpenSyncTab("billing");
                  }}
                  className="w-full min-h-[40px] py-2 px-3 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Bell size={15} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                  <span>Cảnh báo chi phí &amp; Ngân sách</span>
                </button>
              </>
            )}

            {user && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="w-full min-h-[40px] py-2 px-3 text-xs text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
