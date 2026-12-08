import React from "react";
import {
  AlertCircle,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  RefreshCw,
  UploadCloud,
  X,
} from "lucide-react";
import { SyncBillingTab } from "./SyncBillingTab";
import { SyncCronTab } from "./SyncCronTab";
import { SyncVocabTab } from "./SyncVocabTab";
import { SyncModalTab, useFirestoreSyncModal } from "./useFirestoreSyncModal";

interface FirestoreSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: SyncModalTab | "all";
}

const FIRESTORE_CONSOLE_URL =
  "https://console.firebase.google.com/project/gen-lang-client-0416030341/firestore/databases/ai-studio-nihongon4vocab-fd5ad8c1-ca14-45f6-8619-a4844ba03736/data";

export const FirestoreSyncModal: React.FC<FirestoreSyncModalProps> = ({
  isOpen,
  onClose,
  defaultTab = "vocab",
}) => {
  const {
    isAdmin,
    activeTab,
    setActiveTab,
    stats,
    cronStatus,
    isLoadingCounts,
    isSyncing,
    syncProgress,
    progressMessage,
    syncResultSummary,
    errorMessage,
    fetchStats,
    handleSyncVocab,
    handleTriggerServerCron,
  } = useFirestoreSyncModal(isOpen, defaultTab);

  if (!isOpen || !isAdmin) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh]">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md">
              <Database size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  Đồng Bộ Dữ Liệu Lên Cloud Firestore
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-white">
                  NoSQL DB
                </span>
              </div>
              <p className="text-xs text-indigo-200">
                Đồng bộ dữ liệu Từ vựng & Ngữ pháp lên Firebase & quản lý đồng bộ thủ công
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng hộp thoại đồng bộ"
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pt-3 pb-1 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs shrink-0 font-bold">
          <button
            onClick={() => setActiveTab("cron")}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "cron"
                ? "bg-white dark:bg-slate-900 text-indigo-900 dark:text-indigo-300 shadow-xs border border-indigo-200/80 dark:border-indigo-800/80"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Clock size={14} className="text-amber-500 dark:text-amber-400" />
            <span>Đồng Bộ Server (Thủ Công)</span>
          </button>

          <button
            onClick={() => setActiveTab("vocab")}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "vocab"
                ? "bg-white dark:bg-slate-900 text-indigo-900 dark:text-indigo-300 shadow-xs border border-indigo-200/80 dark:border-indigo-800/80"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <BookOpen size={14} className="text-slate-500 dark:text-slate-400" />
            <span>Từ Vựng & Ngữ Pháp N4</span>
          </button>

          <button
            onClick={() => setActiveTab("billing")}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "billing"
                ? "bg-white dark:bg-slate-900 text-rose-900 dark:text-rose-300 shadow-xs border border-rose-300 dark:border-rose-800"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Bell size={14} className="text-rose-500 dark:text-rose-400" />
            <span>Cảnh Báo Chi Phí & Billing</span>
            <span className="text-[9px] font-black bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-1.5 py-0.5 rounded-md">
              Bảo vệ
            </span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-750 text-xs space-y-1.5 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-sans">Firebase Project ID:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                gen-lang-client-0416030341
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-sans">Firestore Database:</span>
              <span className="font-bold text-indigo-700 dark:text-indigo-400 truncate max-w-[280px]">
                ai-studio-nihongon4vocab-fd5ad8c1-ca14-45f6-8619-a4844ba03736
              </span>
            </div>
          </div>

          {activeTab === "cron" && (
            <SyncCronTab
              cronStatus={cronStatus}
              isSyncing={isSyncing}
              onTriggerServerSync={handleTriggerServerCron}
            />
          )}

          {activeTab === "vocab" && (
            <SyncVocabTab
              stats={stats}
              isSyncing={isSyncing}
              onSyncVocab={handleSyncVocab}
            />
          )}

          {activeTab === "billing" && <SyncBillingTab />}

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isSyncing && (
            <div className="space-y-2 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900/50">
              <div className="flex justify-between text-xs font-bold text-indigo-950 dark:text-indigo-200">
                <span className="truncate">{progressMessage}</span>
                <span>{syncProgress}%</span>
              </div>
              <div className="w-full h-2.5 bg-indigo-200/50 dark:bg-indigo-900/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-300 rounded-full"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
            </div>
          )}

          {syncResultSummary && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-3 animate-in fade-in">
              <CheckCircle2
                size={18}
                className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              />
              <div>
                <p className="font-extrabold text-sm text-emerald-950 dark:text-emerald-100">
                  Kết quả đồng bộ Firestore
                </p>
                <p className="text-emerald-800 dark:text-emerald-300 mt-1">{syncResultSummary}</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <a
            href={FIRESTORE_CONSOLE_URL}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink size={13} />
            <span>Xem trực tiếp trên Firebase Console</span>
          </a>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={fetchStats}
              disabled={isLoadingCounts || isSyncing}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Làm mới số liệu"
            >
              <RefreshCw size={15} className={isLoadingCounts ? "animate-spin" : ""} />
            </button>

            <button
              onClick={handleSyncVocab}
              disabled={isSyncing}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <UploadCloud size={16} />
              <span>
                {isSyncing
                  ? "Đang đồng bộ..."
                  : "Đồng bộ Từ Vựng & Ngữ Pháp lên Firebase"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
