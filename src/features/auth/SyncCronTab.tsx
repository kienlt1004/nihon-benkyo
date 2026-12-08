import React from "react";
import { Database, Zap } from "lucide-react";
import type { CronState, SyncLogEntry } from "../../services/serverSyncState";

interface SyncCronTabProps {
  cronStatus: CronState | null;
  isSyncing: boolean;
  onTriggerServerSync: () => void;
}

export const SyncCronTab: React.FC<SyncCronTabProps> = ({
  cronStatus,
  isSyncing,
  onTriggerServerSync,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Database size={20} />
        </div>
        <div className="text-xs">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-extrabold text-indigo-950 dark:text-indigo-200">
              Đồng Bộ Thủ Công Trên Server
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-600 text-white">
              MANUAL ONLY
            </span>
          </div>
          <p className="text-indigo-900/80 dark:text-indigo-300 mt-1 leading-relaxed">
            Đã tắt đồng bộ tự động khi khởi động và định kỳ mỗi giờ để tiết kiệm quota. Khi bấm nút bên dưới, server sẽ đối chiếu dữ liệu hiện có, bỏ qua các mục không đổi và chỉ ghi phần mới/cập nhật.
          </p>
        </div>
      </div>

      <div className="space-y-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 text-xs shadow-2xs">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/60">
          <span className="text-slate-500 dark:text-slate-400">Chế độ đồng bộ:</span>
          <span className="font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
            {cronStatus?.scheduleDescription || "Chỉ đồng bộ thủ công"}
          </span>
        </div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/60">
          <span className="text-slate-500 dark:text-slate-400">Trạng thái hiện tại:</span>
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {cronStatus?.lastStatus === "running" ? "Đang chạy sync..." : "Chờ lệnh thủ công"}
          </span>
        </div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/60">
          <span className="text-slate-500 dark:text-slate-400">Lần chạy gần nhất (Last Run):</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {cronStatus?.lastRun ? new Date(cronStatus.lastRun).toLocaleString("vi-VN") : "Chưa chạy"}
          </span>
        </div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/60">
          <span className="text-slate-500 dark:text-slate-400">Tổng số lượt đã chạy:</span>
          <span className="font-bold text-purple-700 dark:text-purple-400">
            {cronStatus?.totalRuns ?? 0} lần
          </span>
        </div>
        {cronStatus?.lastStats && (
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Lần gần nhất (Đã ghi / Bỏ qua):</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {cronStatus.lastStats.totalItemsCount ?? 0} ghi · {cronStatus.lastStats.skippedCount ?? 0} bỏ qua
            </span>
          </div>
        )}
      </div>

      {cronStatus?.recentLogs && cronStatus.recentLogs.length > 0 && (
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 text-xs space-y-2 shadow-2xs">
          <span className="font-bold text-slate-700 dark:text-slate-300 block">
            Nhật Ký Các Lần Đồng Bộ Gần Đây:
          </span>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {cronStatus.recentLogs.map((log: SyncLogEntry) => (
              <div
                key={log.id}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      log.status === "success" ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {new Date(log.timestamp).toLocaleTimeString("vi-VN")} (
                    {new Date(log.timestamp).toLocaleDateString("vi-VN")})
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Thủ công</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                  <span>{log.itemsSynced} ghi</span>
                  <span>·</span>
                  <span>{log.skippedCount ?? 0} bỏ qua</span>
                  <span>•</span>
                  <span>{(log.durationMs / 1000).toFixed(1)}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          onClick={onTriggerServerSync}
          disabled={isSyncing}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
        >
          <Zap size={14} className="fill-slate-950" />
          <span>Chạy đồng bộ Server ngay</span>
        </button>
      </div>
    </div>
  );
};
